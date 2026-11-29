# Estudo ANPD

Site de estudo para o concurso da ANPD: aulas didáticas em blocos, mapas mentais, cartões de revisão espaçada,
caderno de questões no estilo do TEC/Cebraspe e a lei sempre à mão (cada artigo citado abre a lei com o trecho marcado).

- Site estático (GitHub Pages), sem build: `index.html`, `css/`, `js/`.
- Conteúdo em JSON: `conteudo/` (aulas, mapas, questões, cartões). Leis em `leis/` (texto oficial do Planalto, estruturado). Figuras em `diagramas/`.
- `ferramentas/`: scripts Python que geram `leis/`, `diagramas/` e `conteudo/`.
- Leitura e treino são abertos. O progresso fica no navegador; **salvar na nuvem exige login Google com permissão** (regras em `firestore.rules`).

Conteúdo elaborado por IA a partir das leis. Confira sempre a fonte oficial.
