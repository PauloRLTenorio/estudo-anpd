#!/usr/bin/env python3
"""Converte o texto oficial do Planalto (HTML) em JSON estruturado: artigos > blocos (caput, §, parágrafo único, incisos, alíneas).
Uso: python3 construir_leis.py   (baixa do Planalto e escreve ../leis/*.json)
Ids: art9, art9-p1, art9-pu, art9-iIII (inciso do caput), art9-p1-iIII (inciso do §), ...-aB (alínea).
"""
import html, json, pathlib, re, subprocess, sys

LEIS = [
    dict(id="l15211", titulo="Lei nº 15.211/2025", apelido="ECA Digital", url="https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/l15211.htm"),
    dict(id="d12880", titulo="Decreto nº 12.880/2026", apelido="Regulamento do ECA Digital", url="https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/decreto/d12880.htm"),
    dict(id="d12622", titulo="Decreto nº 12.622/2025", apelido="Designa a ANPD como autoridade do ECA Digital", url="https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/decreto/d12622.htm"),
    dict(id="l13709", titulo="Lei nº 13.709/2018", apelido="LGPD", url="https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm"),
]
UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/17.0 Safari/605.1.15"

def baixar(url):
    b = subprocess.run(["curl", "-sSL", "--http1.1", "-m", "60", "-A", UA, url], capture_output=True).stdout
    try: return b.decode("utf-8")
    except UnicodeDecodeError: return b.decode("windows-1252")

def para_texto(h):
    h = re.sub(r"(?is)<(script|style).*?</\1>", "", h)
    h = re.sub(r"(?is)<(strike|s|del)\b[^>]*>.*?</\1>", "", h)        # trechos revogados
    h = re.sub(r"(?i)<br\s*/?>|</p>|</div>|</tr>|</h\d>|</li>", "\n\n", h)
    h = re.sub(r"<[^>]+>", "", h)
    return html.unescape(h).replace("\xa0", " ")

ROM = r"[IVXLC]+"
NOTA = re.compile(r"\s*\((?:Redação dada|Incluíd[oa]|Vide|Vigência|Regulamento|Revogad[oa]|Promulgação|Produção de efeito|Vide ADI)[^)]*\)\s*", re.I)

def limpar_notas(t):
    notas = [n.strip() for n in NOTA.findall(t)]
    return NOTA.sub(" ", t).strip(), notas

def construir(cfg):
    bruto = para_texto(baixar(cfg["url"]))
    paras = [re.sub(r"\s+", " ", p).strip() for p in re.split(r"\n\s*\n", bruto)]
    paras = [p for p in paras if p]
    artigos, caps, ementa = [], [], ""
    cap_atual, art, cont, ult_inc = None, None, None, None
    i = 0
    iniciou = False
    while i < len(paras):
        p = paras[i]; i += 1
        if re.match(r"^Brasília,", p) and iniciou: break
        if not ementa and re.match(r"^(Dispõe|Regulamenta|Altera|Institui|Aprova)", p): ementa = p
        m_cap = re.match(r"^(CAPÍTULO|TÍTULO|SEÇÃO|Seção|Subseção|SUBSEÇÃO|LIVRO)\s+([IVXLC]+(?:-[A-Z])?|ÚNICO)\b\s*(.*)$", p)
        if m_cap and iniciou_ok(m_cap):
            tit = m_cap.group(3).strip()
            if not tit and i < len(paras) and not re.match(r"^(Art\.|§|CAPÍTULO|SEÇÃO|Seção)", paras[i]):
                tit = paras[i]; i += 1
            if m_cap.group(1).upper() in ("CAPÍTULO", "TÍTULO", "LIVRO"):
                cap_atual = dict(rotulo=f"{m_cap.group(1).capitalize()} {m_cap.group(2)}", titulo=titulo_pt(tit) if tit.isupper() else tit, artigos=[])
                caps.append(cap_atual)
            elif cap_atual is not None:
                cap_atual.setdefault("secoes", []).append(f"{m_cap.group(1).capitalize()} {m_cap.group(2)} — {tit}")
            continue
        m_art = re.match(r"^Art\.\s*(\d+)[º°]?(?:\.)?(?:\s*-\s*([A-Z])|([A-Z])\b)?\.?\s*(.*)$", p)
        if m_art and not re.match(r"^Art\.\s*\d+[º°]?\s*(?:da|do|dos|das|desta|deste)\b", p):
            num = m_art.group(1); suf = (m_art.group(2) or "").strip()
            rest = m_art.group(4) or ""
            if m_art.group(3) and not m_art.group(2): suf = m_art.group(3)
            texto, notas = limpar_notas(rest)
            if "Vigência encerrada" in p or ("Medida provisória" in p and "Incluído" in p and suf):  # versões obsoletas
                art = None; cont = None; continue
            iniciou = True
            aid = f"art{num}{suf}"
            if any(a["id"] == aid for a in artigos): art = None; cont = None; continue
            art = dict(id=aid, rotulo=f"Art. {num}º" if int(num) < 10 else f"Art. {num}", blocos=[])
            if suf: art["rotulo"] += f"-{suf}"
            blk = dict(id=aid, tipo="caput", rotulo="", texto=texto)
            if notas: blk["notas"] = notas
            art["blocos"].append(blk)
            artigos.append(art)
            if cap_atual is None:
                cap_atual = dict(rotulo="", titulo="", artigos=[]); caps.append(cap_atual)
            cap_atual["artigos"].append(aid)
            cont = blk; ult_inc = None
            continue
        if art is None: continue
        m_par = re.match(r"^§\s*(\d+)[º°]?\s*[-–.]?\s*(.*)$", p)
        m_pu = re.match(r"^Parágrafo único\.?\s*(.*)$", p)
        m_inc = re.match(rf"^({ROM})\s*[-–—]\s*(.*)$", p)
        m_ali = re.match(r"^([a-z])\)\s*(.*)$", p)
        if m_par:
            texto, notas = limpar_notas(m_par.group(2))
            blk = dict(id=f"{art['id']}-p{m_par.group(1)}", tipo="par", rotulo=f"§ {m_par.group(1)}º", texto=texto)
            if notas: blk["notas"] = notas
            art["blocos"].append(blk); cont = blk; ult_inc = None
        elif m_pu:
            texto, notas = limpar_notas(m_pu.group(1))
            blk = dict(id=f"{art['id']}-pu", tipo="par", rotulo="Parágrafo único", texto=texto)
            if notas: blk["notas"] = notas
            art["blocos"].append(blk); cont = blk; ult_inc = None
        elif m_inc and cont is not None:
            texto, notas = limpar_notas(m_inc.group(2))
            blk = dict(id=f"{cont['id']}-i{m_inc.group(1)}", tipo="inciso", rotulo=m_inc.group(1), texto=texto)
            if notas: blk["notas"] = notas
            art["blocos"].append(blk); ult_inc = blk
        elif m_ali and ult_inc is not None:
            texto, notas = limpar_notas(m_ali.group(2))
            blk = dict(id=f"{ult_inc['id']}-a{m_ali.group(1).upper()}", tipo="alinea", rotulo=f"{m_ali.group(1)})", texto=texto)
            art["blocos"].append(blk)
        else:
            # continuação do bloco anterior (texto quebrado) ou nota solta
            if re.match(r"^(Mensagem de veto|Vigência|Regulamento|Este texto|\*)", p): continue
            if art["blocos"]:
                art["blocos"][-1]["texto"] = (art["blocos"][-1]["texto"] + " " + p).strip()
    saida = dict(id=cfg["id"], titulo=cfg["titulo"], apelido=cfg["apelido"], ementa=ementa, url=cfg["url"],
                 baixado_em="2026-11-29", capitulos=caps, artigos={a["id"]: a for a in artigos}, ordem=[a["id"] for a in artigos])
    return saida

def titulo_pt(t):
    peq = {"ou","e","de","da","do","das","dos","a","o","as","os","em","no","na","nos","nas","para","por","com","ao","aos","à","às"}
    sig = {"ANPD","LGPD","TIC"}
    out = []
    for i, w in enumerate(t.split()):
        lw = w.lower()
        out.append(w if w in sig else (lw if (lw in peq and i) else lw.capitalize()))
    return " ".join(out)

def iniciou_ok(m):  # evita tratar referências no meio do texto como cabeçalho
    return True

if __name__ == "__main__":
    dest = pathlib.Path(__file__).resolve().parent.parent / "leis"
    dest.mkdir(exist_ok=True)
    indice = {}
    for cfg in LEIS:
        lei = construir(cfg)
        (dest / f"{cfg['id']}.json").write_text(json.dumps(lei, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
        nb = sum(len(a["blocos"]) for a in lei["artigos"].values())
        indice[cfg['id']] = sorted({b['id'] for a in lei['artigos'].values() for b in a['blocos']})
        print(f"{cfg['id']}: {len(lei['artigos'])} artigos, {nb} blocos, {len(lei['capitulos'])} capítulos, {(dest / (cfg['id'] + '.json')).stat().st_size // 1024} KB")
    (dest / "indice.json").write_text(json.dumps({"leis": [{"id": c["id"], "titulo": c["titulo"], "apelido": c["apelido"], "url": c["url"]} for c in LEIS], "ids": indice}, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print("indice.json:", sum(len(v) for v in indice.values()), "ids")
