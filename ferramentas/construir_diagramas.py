#!/usr/bin/env python3
"""Gera os diagramas SVG das aulas em ../diagramas. Usam variáveis CSS do site (tema claro/escuro) e currentColor."""
import pathlib, html

OUT = pathlib.Path(__file__).resolve().parent.parent / "diagramas"
OUT.mkdir(exist_ok=True)

def esc(s): return html.escape(s, quote=False)

def texto(x, y, linhas, tam=15, peso=400, anc="middle", cor="currentColor", esp=1.25):
    if isinstance(linhas, str): linhas = [linhas]
    t = f'<text x="{x}" y="{y}" text-anchor="{anc}" font-size="{tam}" font-weight="{peso}" fill="{cor}">'
    for i, l in enumerate(linhas):
        t += f'<tspan x="{x}" dy="{0 if i == 0 else tam * esp}">{esc(l)}</tspan>'
    return t + "</text>"

def caixa(x, y, w, h, linhas, fundo="var(--info-bg)", borda="var(--prim)", tam=15, peso=400, rx=12, titulo=None):
    s = f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fundo}" stroke="{borda}" stroke-width="2"/>'
    ls = linhas if isinstance(linhas, list) else [linhas]
    total = len(ls) * tam * 1.25 + (tam * 1.4 if titulo else 0)
    ty = y + (h - total) / 2 + tam
    if titulo:
        s += texto(x + w / 2, ty, titulo, tam=tam, peso=700); ty += tam * 1.4
    s += texto(x + w / 2, ty, ls, tam=tam, peso=peso)
    return s

def seta(x1, y1, x2, y2, cor="var(--suave)"):
    return f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{cor}" stroke-width="2.5" marker-end="url(#ponta)"/>'

def svg(w, h, corpo, titulo):
    defs = '<defs><marker id="ponta" markerWidth="10" markerHeight="8" refX="9" refY="4" orient="auto"><path d="M0,0 L10,4 L0,8 z" fill="var(--suave)"/></marker></defs>'
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" role="img" aria-label="{esc(titulo)}" '
            f'style="max-width:100%;height:auto;font-family:inherit">{defs}{corpo}</svg>')

def gravar(nome, conteudo): (OUT / nome).write_text(conteudo, encoding="utf-8")

# 1. Linha do tempo das normas
c = '<line x1="60" y1="120" x2="740" y2="120" stroke="var(--linha)" stroke-width="6" stroke-linecap="round"/>'
for x, data, cor, tit, sub in [
    (130, "17/09/2025", "var(--prim)", "Lei 15.211", ["publicada;", "Decreto 12.622 designa a ANPD"]),
    (400, "17/03/2026", "var(--ok)", "Lei entra em vigor", ["art. 41-A", "(Lei 15.352/2026)"]),
    (670, "18/03/2026", "#d97706", "Decreto 12.880", ["regulamenta a lei; Política", "Nacional; Centro de Triagem (PF)"]),
]:
    c += f'<circle cx="{x}" cy="120" r="14" fill="{cor}" stroke="var(--card)" stroke-width="4"/>'
    c += texto(x, 78, data, tam=17, peso=700) + texto(x, 170, tit, tam=15, peso=700) + texto(x, 192, sub, tam=13, cor="var(--suave)")
gravar("linha-do-tempo.svg", svg(800, 230, c, "Linha do tempo das normas do ECA Digital"))

# 2. Escada de gravidade
c = ""
degraus = [
    (30, 230, 240, 90, "var(--ok-bg)", "var(--ok)", "ADEQUADO", ["Sem restrição de idade"]),
    (290, 150, 240, 170, "var(--dica-bg)", "#d97706", "IMPRÓPRIO / INADEQUADO", ["3 condições cumulativas:", "classificação indicativa", "segurança por padrão", "supervisão parental"]),
    (550, 70, 240, 250, "var(--erro-bg)", "var(--erro)", "PROIBIDO", ["verificação de idade eficaz", "+ impedir o acesso", "(11 categorias)", "autodeclaração: vedada"]),
]
for x, y, w, h, f, b, t, ls in degraus:
    c += caixa(x, y, w, h, ls, fundo=f, borda=b, tam=14, titulo=t)
c += seta(150, 222, 150, 190, "var(--suave)") if False else ""
c += texto(400, 30, "Quanto mais grave o risco, mais forte a barreira", tam=16, peso=700)
gravar("escada-gravidade.svg", svg(820, 345, c, "Escada de gravidade: adequado, impróprio ou inadequado, proibido"))

# 3. Fluxo do sinal de idade
c = ""
c += caixa(20, 80, 170, 120, ["Pais e", "criança ou", "adolescente"], fundo="var(--card)", borda="var(--suave)", titulo="Usuário")
c += caixa(250, 60, 200, 160, ["aferem a idade de forma", "proporcional e auditável;", "pais configuram", "supervisão e autorizam", "downloads"], tam=13, titulo="Loja de apps / sistema operacional")
c += caixa(520, 60, 200, 160, ["recebe o sinal de idade", "(sem data de nascimento", "exata) e adequa a", "experiência; mantém", "mecanismos próprios"], tam=13, fundo="var(--anpd-bg)", borda="#0f766e", titulo="App ou serviço")
c += seta(190, 140, 248, 140) + seta(450, 140, 518, 140)
c += texto(484, 120, "sinal de idade", tam=12, cor="var(--suave)") + texto(484, 105, "API segura", tam=12, cor="var(--suave)")
c += caixa(250, 250, 470, 60, ["Responsabilidade solidária de toda a cadeia (art. 15)"], fundo="var(--dica-bg)", borda="var(--acento)", tam=14, peso=600)
c += texto(370, 30, "Como a idade chega ao aplicativo", tam=16, peso=700, anc="start") if False else texto(380, 32, "Como a informação de idade chega ao aplicativo", tam=16, peso=700)
gravar("fluxo-sinal-idade.svg", svg(740, 330, c, "Fluxo: usuário, loja ou sistema operacional, aplicativo"))

# 4. Escada de sanções
c = texto(400, 28, "Sanções do art. 35: quem aplica cada uma", tam=16, peso=700)
niveis = [
    (30, 205, "I. Advertência", ["prazo de até 30 dias", "para corrigir"], "ANPD", "var(--ok-bg)", "var(--ok)"),
    (225, 160, "II. Multa simples", ["até 10% do faturamento no Brasil", "ou R$ 10 a R$ 1.000 por usuário", "teto R$ 50 mi por infração"], "ANPD", "var(--dica-bg)", "#d97706"),
    (420, 115, "III. Suspensão temporária", ["das atividades"], "Poder Judiciário", "var(--erro-bg)", "var(--erro)"),
    (615, 70, "IV. Proibição", ["de exercício das atividades"], "Poder Judiciário", "var(--erro-bg)", "var(--erro)"),
]
for x, y, t, ls, quem, f, b in niveis:
    h = 330 - y
    c += caixa(x, y, 175, h - 40, ls, fundo=f, borda=b, tam=12, titulo=t)
    c += f'<rect x="{x}" y="{330 - 34}" width="175" height="30" rx="8" fill="{b}"/>' + texto(x + 87, 330 - 14, quem, tam=13, peso=700, cor="#fff")
gravar("escada-sancoes.svg", svg(820, 340, c, "Escada de sanções e quem as aplica"))

# 5. Quem faz o quê
c = caixa(300, 150, 200, 90, ["regulamenta, fiscaliza,", "habilita entidades,", "aplica advertência e multa"], fundo="var(--prim)", borda="var(--prim-esc)", tam=13, titulo="ANPD")
c = c.replace('fill="currentColor"', 'fill="var(--prim-ink)"')
sat = [
    (20, 20, 210, 80, ["suspensão e proibição", "(art. 35, § 5º)"], "Poder Judiciário"),
    (570, 20, 210, 80, ["recebem e distribuem", "ordens de bloqueio"], "Anatel e CGI.br"),
    (20, 290, 210, 80, ["recebe relatórios de crimes", "(Centro de Triagem)"], "Polícia Federal"),
    (570, 290, 210, 80, ["soluções públicas gratuitas", "de verificação de idade"], "MGI"),
    (295, 300, 210, 80, ["classificação indicativa;", "autorização judicial (CNJ, CNMP)"], "Min. da Justiça"),
]
for x, y, w, h, ls, t in sat:
    c += caixa(x, y, w, h, ls, tam=12, titulo=t)
for (x, y, w, h, *_ ) in sat:
    cx, cy = x + w / 2, y + h / 2
    ax = 400 + (cx - 400) * 0.45; ay = 195 + (cy - 195) * 0.45
    c = f'<line x1="{cx}" y1="{cy}" x2="{ax}" y2="{ay}" stroke="var(--linha)" stroke-width="3"/>' + c
gravar("quem-faz-o-que.svg", svg(800, 395, c, "Quem faz o quê no ECA Digital"))
print("diagramas:", sorted(p.name for p in OUT.glob("*.svg")))
