#!/usr/bin/env python3
"""Monta o conteúdo do site (conteudo/) a partir do texto-base das aulas + enriquecimentos didáticos.
Uso: python3 ferramentas/construir_conteudo.py   (rode também construir_leis.py, construir_diagramas.py e questoes_eca.py)"""
import json, pathlib, sys
AQUI = pathlib.Path(__file__).resolve().parent
RAIZ = AQUI.parent
sys.path.insert(0, str(AQUI))
from enriquecimentos import ENRIQ
from cartoes_eca import CARTOES

BASE = RAIZ.parent / "conteudo" / "eca-digital"   # texto-base (aulas v1)
DEST = RAIZ / "conteudo"
(DEST / "aulas").mkdir(parents=True, exist_ok=True); (DEST / "mapas").mkdir(exist_ok=True); (DEST / "eca-digital").mkdir(exist_ok=True)

def ler(nome): return json.loads((BASE / nome).read_text(encoding="utf-8"))

fontes_v1 = ["01-modulo-e-aula-1.json", "02-aula-2.json", "03-aula-3.json", "04-aula-4.json", "05-aula-5.json", "06-aula-6.json"]
modulo = ler(fontes_v1[0])["modulos"][0]
aulas_idx = []
for arq in fontes_v1:
    a = ler(arq)["aulas"][0]
    e = ENRIQ[a["id"]]
    passos = []
    for n, s in enumerate(a["secoes"]):
        ex = e.get("passos", {}).get(n, {})
        blocos = list(ex.get("inicio", [])) + list(s["blocos"]) + list(ex.get("fim", []))
        ids = e.get("testes", {}).get(n)
        if ids: blocos.append({"t": "teste", "ids": ids})
        passos.append({"titulo": s["titulo"], "blocos": blocos})
    saida = {
        "id": a["id"], "modulo": a["modulo"], "ordem": a["ordem"], "titulo": a["titulo"], "tempo": a["tempo"] + 4,
        "lei": "l15211", "resumo": a.get("resumo", ""), "em30": e["em30"], "porqueANPD": e["porqueANPD"],
        "passos": passos,
        "fechamento": {"checklist": e["checklist"], "cartoes": True, **({"caso": {k: v for k, v in e["caso_final"].items() if k != "t"}} if "caso_final" in e else {})},
        "fontes": a.get("fontes", []),
    }
    (DEST / "aulas" / f"{a['id']}.json").write_text(json.dumps(saida, ensure_ascii=False, indent=1), encoding="utf-8")
    aulas_idx.append({"id": a["id"], "modulo": a["modulo"], "ordem": a["ordem"], "titulo": a["titulo"], "tempo": saida["tempo"], "lei": "l15211", "passos": len(passos), "resumo": saida["resumo"]})

# mapa mental
mapa = ler("07-mapa-mental.json")["mapas"][0]
mapa["lei"] = "l15211"
(DEST / "mapas" / f"{mapa['id']}.json").write_text(json.dumps(mapa, ensure_ascii=False, indent=1), encoding="utf-8")

# cartões
cartoes = []
for i, (aula, frente, verso, fonte) in enumerate(CARTOES, 1):
    cartoes.append({"id": f"c-eca-{i:03d}", "aula": aula, "frente": frente, "verso": verso, "fonte": fonte, "lei": "l15211"})
(DEST / "eca-digital" / "cartoes.json").write_text(json.dumps({"cartoes": cartoes}, ensure_ascii=False, indent=1), encoding="utf-8")

# índice
indice = {
    "versao": "2026-11-29",
    "modulos": [{"id": modulo["id"], "ordem": modulo["ordem"], "titulo": modulo["titulo"], "descricao": modulo["descricao"]}],
    "aulas": aulas_idx,
    "mapas": [{"id": mapa["id"], "modulo": mapa["modulo"], "aula": None, "titulo": mapa["titulo"]}],
}
(DEST / "index.json").write_text(json.dumps(indice, ensure_ascii=False, indent=1), encoding="utf-8")
print("aulas:", len(aulas_idx), "| cartões:", len(cartoes), "| mapa:", mapa["id"])
