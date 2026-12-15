"""Pruebas E2E (Playwright). Uso: python3 tests/run_tests.py [ruta/index.html]"""
import sys, os, json
from playwright.sync_api import sync_playwright
URL = "file://" + os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), "..", "index.html"))
res = []
def T(name, fn):
    try:
        r = fn(); ok = r is None or r is True
        res.append((name, ok, "" if ok else str(r)))
    except Exception as ex:
        res.append((name, False, str(ex).split("\n")[0][:140]))
with sync_playwright() as p:
    b = p.chromium.launch(); ctx = b.new_context(viewport={"width": 1280, "height": 800}); pg = ctx.new_page()
    errs = []; pg.on("pageerror", lambda e: errs.append(str(e))); pg.on("console", lambda m: m.type == "error" and errs.append(m.text))
    answers = []
    flag = {"dismiss": False}
    def on_dialog(d):
        if d.type == "prompt":
            if flag["dismiss"]: flag["dismiss"] = False; d.dismiss()
            else: d.accept(answers.pop(0) if answers else "")
        else: d.accept()
    pg.on("dialog", on_dialog)
    def fresh(): pg.goto(URL); pg.evaluate("localStorage.clear()"); pg.goto(URL)
    def tab(n): pg.evaluate(f"S.tab='{n}';render()")
    fresh()
    T("carga sin errores JS", lambda: errs == [] or errs)
    def tabs():
        for t in ["party", "abil", "enc", "tools", "lib"]:
            tab(t)
            if pg.inner_text("#app").strip() == "": return f"pestaña {t} vacía"
        return errs == [] or errs
    T("todas las pestañas renderizan", tabs)
    def persist():
        pg.evaluate("S.h[0].name='Zed';save()"); pg.reload()
        return pg.evaluate("S.h[0].name") == "Zed"
    T("persistencia tras recargar", persist)
    def stamina():
        fresh(); pg.evaluate("S.h[0].max=30;S.h[0].st=30;render()"); o = []
        for v, exp in [(15, "Debilitado"), (0, "Muriendo"), (-14, "Muriendo"), (-15, "Muerto"), (30, "Activo")]:
            pg.evaluate(f"S.h[0].st={v}"); o.append((v, pg.evaluate("stat(S.h[0])"), exp))
        bad = [x for x in o if x[1] != x[2]]; return bad == [] or bad
    T("estados de aguante (Debilitado/Muriendo/Muerto)", stamina)
    def clampmax():
        fresh(); pg.evaluate("U(S.h[0].id,'max',10)"); return pg.evaluate("S.h[0].st") <= 10 or "aguante actual > máximo"
    T("bajar máximo recorta aguante actual", clampmax)
    def dmgfloor():
        fresh(); pg.evaluate("S.h[0].st=0;dmg(S.h[0].id,5)"); return pg.evaluate("S.h[0].st") == 5
    T("curar desde 0 funciona", dmgfloor)
    def maxzero():
        fresh(); pg.evaluate("U(S.h[0].id,'max',0)"); h = pg.inner_html("#app"); return ("NaN" not in h and "Infinity" not in h) or "NaN/Infinity en la barra"
    T("máximo 0 no rompe la barra", maxzero)
    def heal():
        fresh(); pg.evaluate("S.h[0].st=1;S.h[0].rec=2;heal(S.h[0].id);heal(S.h[0].id);heal(S.h[0].id)")
        return pg.evaluate("[S.h[0].rec,S.h[0].st]") == [0, 21] or pg.evaluate("[S.h[0].rec,S.h[0].st]")
    T("recuperaciones gastan y curan 1/3", heal)
    def cond():
        fresh(); pg.evaluate("tog(S.h[0].id,'Prone');tog(S.h[0].id,'Dazed');tog(S.h[0].id,'Prone')"); return pg.evaluate("S.h[0].conds") == ["Dazed"]
    T("condiciones on/off", cond)
    def xss():
        fresh(); pg.evaluate("window.pwn=0"); pg.evaluate("S.h[0].name='<img src=x onerror=window.pwn=1>';S.h[0].ab[0].n='<b onclick=1>x';render()"); pg.wait_for_timeout(200)
        return pg.evaluate("window.pwn") == 0 or "XSS ejecutado"
    T("sin XSS en nombres", xss)
    def addab():
        fresh(); n = pg.evaluate("S.h[0].ab.length"); answers.extend(["Nueva", "Free", "2 Ira", "Efecto"]); pg.evaluate("addAb(S.h[0].id)")
        a = pg.evaluate("S.h[0].ab.at(-1)"); pg.evaluate("delAb(S.h[0].id,S.h[0].ab.length-1)")
        return (a["n"] == "Nueva" and a["t"] == "Free" and pg.evaluate("S.h[0].ab.length") == n) or a
    T("añadir/borrar habilidad", addab)
    def cancelab():
        fresh(); n = pg.evaluate("S.h[0].ab.length")
        flag["dismiss"] = True; pg.evaluate("addAb(S.h[0].id)"); return pg.evaluate("S.h[0].ab.length") == n
    T("cancelar prompt no añade habilidad", cancelab)
    def filt():
        fresh(); tab("abil"); pg.select_option("select", "Maneuver"); t = pg.inner_text("#app")
        ok = "Salto furioso" in t and "Golpe brutal" not in t; pg.select_option("select", ""); return ok or "filtro por tipo falla"
    T("filtro por tipo en Habilidades", filt)
    def search():
        fresh(); tab("abil"); pg.fill("input[placeholder^=Buscar]", "sagrado"); pg.keyboard.press("Tab"); t = pg.inner_text("#app")
        return ("Castigo" in t and "Salto" not in t) or "búsqueda falla"
    T("búsqueda en Habilidades", search)
    def mons():
        fresh(); answers.extend(["Goblin", "10", "3"]); pg.evaluate("addMon()")
        if pg.evaluate("S.enc.mons.length") != 3: return "no creó 3"
        m = pg.evaluate("S.enc.mons[0].id"); pg.evaluate(f"dmg('{m}',-10)"); s = pg.evaluate(f"stat(H('{m}'))"); pg.evaluate(f"rm('{m}')")
        return (s == "Muerto" and pg.evaluate("S.enc.mons.length") == 2) or s
    T("monstruos: crear x3, matar, quitar", mons)
    def rnd():
        fresh(); pg.evaluate("S.enc.malice=0;S.enc.round=1;nextRound()"); m = pg.evaluate("S.enc.malice")
        return m == 4 or f"malicia tras ronda 2 = {m}, esperado héroes(2)+ronda(2)=4"
    T("Malicia = héroes + nº de ronda", rnd)
    def acted():
        fresh(); pg.evaluate("act(S.h[0].id);nextRound()"); return pg.evaluate("S.h[0].acted") is False
    T("siguiente ronda reinicia turnos", acted)
    def rollkeep():
        fresh(); tab("tools"); pg.fill("#mod", "5"); pg.select_option("#eb", "1"); pg.click("text=Tirar")
        return pg.input_value("#mod") == "5" or f"mod reseteado a {pg.input_value('#mod')}"
    T("la tirada conserva mod/bordes", rollkeep)
    def tiers():
        fresh(); tab("tools"); o = []
        for d, mod, eb, tier in [(5, 0, 0, 1), (11, 1, 0, 2), (6, 5, 0, 1), (8, 9, 0, 3), (10, 9, 0, 3), (5, 5, 1, 2), (5, 5, -2, 1), (6, 5, 2, 2), (10, 9, -2, 2), (1, 0, 0, 1), (19, -5, 0, 3)]:
            d1 = (d + 1) // 2; d2 = d - d1
            got = pg.evaluate(f"(()=>{{const v=[{(d1-1)/10+.001},{(d2-1)/10+.001}];const o=Math.random;Math.random=()=>v.shift();document.getElementById('mod').value={mod};document.getElementById('eb').value={eb};roll();Math.random=o;return R.tier}})()")
            if got != tier: o.append((d, mod, eb, got, tier))
        return o == [] or o
    T("niveles de la tirada de poder (11 casos, incl. crítico)", tiers)
    def resp():
        fresh(); pg.evaluate("S.h[0].st=3;S.h[0].rec=0;S.h[0].vict=2;S.h[0].res=4;S.h[0].conds=['Dazed'];S.enc.mons.push({id:'x',mon:true,name:'m',st:1,max:5,conds:[],acted:false});respite()")
        v = pg.evaluate("[S.h[0].st==S.h[0].max,S.h[0].rec==S.h[0].rmax,S.h[0].vict,S.h[0].xp,S.h[0].conds.length,S.h[0].res,S.enc.mons.length]")
        return v == [True, True, 0, 2, 0, 0, 0] or f"{v} (res debe volver a 0)"
    T("Respiro restaura todo (incl. recurso heroico a 0)", resp)
    def exim():
        fresh(); pg.evaluate("S.h[0].name='Exp';save()"); data = pg.evaluate("JSON.stringify(S)")
        open("/tmp/ok.json", "w").write(data); open("/tmp/bad.json", "w").write("{no json"); open("/tmp/wrong.json", "w").write('{"foo":1}')
        tab("tools"); pg.set_input_files("#f", "/tmp/wrong.json"); pg.wait_for_timeout(300)
        broke = pg.inner_text("#app").strip() == "" or any("Cannot" in e for e in errs)
        return not broke or "importar JSON de otra forma rompe la app"
    T("importar JSON con estructura inválida no rompe", exim)
    def bad_ls():
        pg.goto(URL); pg.evaluate("localStorage.dsdir='{\"tab\":\"zzz\",\"h\":5}'"); errs.clear(); pg.goto(URL)
        return pg.inner_text("#app").strip() != "" or "localStorage corrupto deja pantalla en blanco"
    T("localStorage corrupto se recupera", bad_ls)
    def nohero():
        fresh(); pg.evaluate("S.h=[];render()"); 
        for t in ["abil", "enc", "tools"]: tab(t)
        return errs == [] or errs[-1:]
    T("sin héroes no hay errores", nohero)
    def delh():
        fresh(); n = pg.evaluate("S.h.length"); pg.evaluate("delHero(S.h[0].id)"); return pg.evaluate("S.h.length") == n - 1
    T("eliminar héroe", delh)
    def mobile():
        fresh(); pg.set_viewport_size({"width": 375, "height": 700}); o = []
        for t in ["party", "abil", "enc", "tools"]:
            tab(t); w = pg.evaluate("document.documentElement.scrollWidth")
            if w > 380: o.append((t, w))
        pg.set_viewport_size({"width": 1280, "height": 800}); return o == [] or f"desborde horizontal: {o}"
    T("móvil 375px sin desborde horizontal", mobile)
    def scrollkeep():
        fresh(); pg.evaluate("for(let i=0;i<4;i++)addHero()"); tab("party"); pg.evaluate("window.scrollTo(0,400)"); y0 = pg.evaluate("scrollY")
        pg.evaluate("U(S.h[0].id,'lvl',3)"); return abs(pg.evaluate("scrollY") - y0) < 5 or "el scroll salta al editar"
    T("editar no salta el scroll", scrollkeep)
    def foc():
        fresh(); pg.click("input.n >> nth=0"); pg.keyboard.type("Q"); pg.keyboard.press("Tab"); a = pg.evaluate("document.activeElement.tagName")
        return a in ("INPUT", "SELECT", "BUTTON") and pg.evaluate("document.activeElement!==document.body") or "se pierde el foco al editar (Tab)"
    T("Tab conserva foco tras editar", foc)
    def libuse():
        fresh(); answers.extend(["3"]); pg.evaluate("useMon(0)")
        return (pg.evaluate("S.enc.mons.length") == 3 and pg.evaluate("S.tab") == "enc" and pg.evaluate("S.enc.mons[0].ab.length") > 0) or "useMon falla"
    T("biblioteca: añadir x3 al encuentro", libuse)
    def libcrud():
        fresh(); n = pg.evaluate("S.lib.length"); answers.extend(["Ogro", "2", "Brute", "6", "40", "5", "4", "Garrote", "Golpe"]); pg.evaluate("newMon()")
        m = pg.evaluate("S.lib.at(-1)"); pg.evaluate("delMon(S.lib.length-1)")
        return (m["n"] == "Ogro" and m["st"] == 40 and pg.evaluate("S.lib.length") == n) or m
    T("biblioteca: crear y borrar monstruo", libcrud)
    def libfilter():
        fresh(); tab("lib"); pg.fill("input[placeholder^=Filtrar]", "arquero"); pg.keyboard.press("Tab"); t = pg.inner_text("#app")
        return ("Arquero" in t and "Soldado" not in t) or "filtro de biblioteca falla"
    T("biblioteca: filtro", libfilter)
    def ev():
        fresh(); answers.extend(["2"]); pg.evaluate("useMon(0)"); t = pg.inner_text("#app"); return ("6 / 12" in t) or "VE esperado '6 / 12': " + t[t.find("Valor"):t.find("Valor")+40]
    T("valor de encuentro vs presupuesto", ev)
    def startend():
        fresh(); pg.evaluate("S.h[0].vict=3;S.h[1].vict=1;startEnc()"); m = pg.evaluate("S.enc.malice")
        pg.evaluate("S.h[0].res=5;endEnc()"); return (m == 2 and pg.evaluate("S.h[0].res") == 0) or f"malice inicial {m}"
    T("iniciar (Malicia=victorias medias) / terminar encuentro", startend)
    def rt():
        fresh(); pg.evaluate("S.h[0].name='RT';S.lib.push({n:'X',lvl:1,role:'r',ev:1,st:1,spd:1,fs:1,ab:[]});save()"); data = pg.evaluate("JSON.stringify(S)")
        open("/tmp/ok.json", "w").write(data); pg.evaluate("localStorage.clear()"); pg.goto(URL); tab("tools"); pg.set_input_files("#f", "/tmp/ok.json"); pg.wait_for_timeout(300)
        return (pg.evaluate("S.h[0].name") == "RT" and pg.evaluate("S.lib.length") == 3) or "ida y vuelta JSON falla"
    T("exportar → importar conserva datos", rt)
    def liveupd():
        fresh(); pg.evaluate("S.h[0].max=30;S.h[0].st=30"); pg.evaluate("render()"); pg.fill("[data-f$=':st'] >> nth=0", "10"); pg.keyboard.press("Tab")
        return pg.inner_text("[data-stat] >> nth=0") == "Debilitado" or "estado no se actualiza en vivo"
    T("editar aguante actualiza estado/barra sin re-render", liveupd)
    def extras():
        fresh(); pg.evaluate("U(S.h[0].id,'sk','Atletismo');U(S.h[0].id,'ren',2);save()"); pg.reload(); return pg.evaluate("[S.h[0].sk,S.h[0].ren]") == ["Atletismo", 2]
    T("campos nuevos de ficha (habilidades, renombre) persisten", extras)
    b.close()
w = max(len(n) for n, _, _ in res); ok = sum(1 for _, o, _ in res if o)
for n, o, m in res: print(("PASS " if o else "FAIL ") + n.ljust(w) + ("" if o else "  → " + m))
print(f"\n{ok}/{len(res)} OK"); sys.exit(0 if ok == len(res) else 1)
