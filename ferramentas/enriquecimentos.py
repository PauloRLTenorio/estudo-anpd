# Enriquecimentos didáticos de cada aula do módulo ECA Digital: resumo de 30 s, contexto ANPD, analogias, casos práticos,
# figuras, testes rápidos (ids de questões) e fechamento. O texto-base de cada aula vem de ../../conteudo/eca-digital/*.json.

def caso(titulo, cenario, pergunta, resposta): return {"t": "caso", "titulo": titulo, "cenario": cenario, "pergunta": pergunta, "resposta": resposta}
def analogia(texto, titulo="Pense assim"): return {"t": "caixa", "tipo": "analogia", "titulo": titulo, "paragrafos": [texto]}
def anpd(texto, titulo="Na prática da ANPD"): return {"t": "caixa", "tipo": "anpd", "titulo": titulo, "paragrafos": [texto]}
def figura(arq, alt, legenda=None): return {"t": "svg", "arquivo": arq, "alt": alt, "legenda": legenda}

ENRIQ = {
"eca-1-visao-geral": {
  "em30": [
    "**ECA Digital** = Lei 15.211/2025: protege crianças e adolescentes na internet **obrigando as empresas** a projetar produtos seguros.",
    "Vale para produto **direcionado** a eles **ou de acesso provável** por eles, mesmo de empresa estrangeira (art. 1º).",
    "A **ANPD** é a autoridade: regulamenta, fiscaliza e aplica advertência e multa. Em vigor desde **17/03/2026**.",
  ],
  "porqueANPD": "A ANPD passou a ser, além da autoridade da LGPD, a autoridade do ECA Digital. Na prática, o especialista vai olhar para produtos reais (aplicativos, jogos, redes sociais, lojas de aplicativos) e responder: isso é ‘de acesso provável’ por menores? Quais dados estão sendo tratados? A configuração padrão protege? Entender o **alcance** da lei é o primeiro passo de qualquer fiscalização.",
  "passos": {
    0: {"fim": [figura("linha-do-tempo.svg", "Linha do tempo: 17/09/2025 lei e Decreto 12.622; 17/03/2026 vigência; 18/03/2026 Decreto 12.880", "Linha do tempo do ECA Digital: o decreto regulamentador veio um dia depois de a lei entrar em vigor. O ‘Centro de Triagem (PF)’ é o Centro Nacional de Triagem de Notificações, que o Decreto 12.880 (art. 37) autoriza criar dentro da Polícia Federal para receber os relatórios de conteúdo com indício de crime (você vê isso na aula 5).")]},
    1: {"fim": [caso("o aplicativo ‘Ritmo’", "O ‘Ritmo’ é um aplicativo de vídeos curtos de uma empresa sediada em outro país. Os termos de uso dizem ‘18+’, mas os vídeos mais virais são de dança e desafios populares entre 12 e 16 anos, o cadastro leva 30 segundos e há mensagens privadas entre desconhecidos.",
                       "A Lei 15.211 se aplica ao ‘Ritmo’? Quais critérios do art. 1º, parágrafo único, você usaria?",
                       ["**Sim, em tese.** O aplicativo é de **acesso provável** por adolescentes, mesmo sem ser ‘direcionado’ a eles, e a empresa estar no exterior **não afasta** a lei (art. 1º, caput).",
                        "Critérios: **I** (probabilidade de uso e atratividade: conteúdo popular entre 12 e 16 anos), **II** (facilidade: cadastro rápido) e **III** (risco: interação social com desconhecidos).",
                        "O ‘18+’ nos termos de uso é só uma declaração. A análise parte de **critérios objetivos do produto**, e não do rótulo."])]},
    2: {"fim": [anpd("Quando você ler uma política de privacidade ou um relatório de impacto, o **dicionário do art. 2º** diz o que é ‘perfilamento’, ‘monetização’ ou ‘rede social’. Se o fornecedor usa outro conceito, é você quem confere se o produto se enquadra no conceito **da lei**.", "Na prática da ANPD: o dicionário vira régua")]},
    3: {"inicio": [analogia("É como a regra de segurança de brinquedos: o **fabricante** é quem precisa testar e garantir que o produto é seguro. Os pais continuam brincando junto, supervisionando (art. 3º, parágrafo único), mas a lei **não transfere** toda a responsabilidade para eles.")]},
  },
  "testes": {0: ["q-eca-1-09", "q-eca-1-14"], 1: ["q-eca-1-01", "q-eca-1-13", "q-eca-1-02", "q-eca-1-03"], 2: ["q-eca-1-05", "q-eca-1-06", "q-eca-1-07"], 3: ["q-eca-1-11"], 4: ["q-eca-1-08"]},
  "checklist": ["Explicar o que é o ECA Digital e quando entrou em vigor (17/03/2026).", "Dizer os dois critérios do art. 1º (direcionado **ou** acesso provável) e as 3 situações de acesso provável (A-F-R).", "Diferenciar **perfilamento**, **monetização** e **impulsionamento**.", "Dizer quem é a autoridade (ANPD) e o que ela aplica (advertência e multa)."],
},
"eca-2-deveres-gerais": {
  "em30": [
    "Quatro deveres gerais (**PPIS**): **P**revenção, **P**roteção, **I**nformação e **S**egurança (art. 5º).",
    "O padrão é sempre o **mais protetivo** (privacidade por padrão, art. 7º); há **6 riscos** a prevenir (art. 6º) e **5 deveres** no art. 8º.",
    "Decreto 12.880: **uso compulsivo** (4 mecanismos), **dark patterns** e **IA conversacional** (4 deveres).",
  ],
  "porqueANPD": "Aqui está a ponte entre **lei e TI**: privacidade por padrão, desenho de interfaces, recomendação algorítmica e IA conversacional são **decisões técnicas**. O especialista da ANPD precisa ler o produto (configurações iniciais, fluxos, notificações, comportamento do assistente) e dizer se ele cumpre a lei.",
  "passos": {
    2: {"fim": [analogia("É como uma casa com a **trava de segurança nas tomadas já instalada**: ninguém precisa lembrar de ligá-la. Se alguém quiser tirar, precisa saber o risco e escolher conscientemente (art. 7º, § 1º).")]},
    4: {"fim": [caso("o assistente de lição de casa", "Um aplicativo de reforço escolar inclui um assistente de IA que conversa por texto com alunos de 11 a 16 anos. O assistente tem nome humano, elogia o aluno ao fim de cada resposta e pergunta repetidamente ‘mais uma pergunta?’. O aplicativo envia notificações diárias: ‘sua sequência está em risco!’.",
                       "Quais dispositivos do Decreto 12.880/2026 estão em jogo?",
                       ["**Art. 11 (IA conversacional):** o assistente deve ser **transparente** sobre ser sintético e automatizado. Um nome humano, sem aviso claro de que se trata de uma máquina, vai contra isso. Há ainda o dever de prevenir **manipulação comportamental** e avaliar o **risco algorítmico**.",
                        "**Art. 9º (uso excessivo):** o parágrafo único traz quatro mecanismos e, ao contrário do art. 10, não usa ‘entre outras’. Por isso cada comportamento precisa ser conferido contra o rol. Notificações diárias só entram em ‘notificações excessivas’ conforme a frequência e o volume. O ‘mais uma pergunta?’ e a sequência diária só se encaixam em ‘novos conteúdos sem solicitação’ e ‘recompensas pelo tempo de uso’ se o produto de fato entregar conteúdo ou prêmio por isso. O enquadramento é uma análise, não é automático.",
                        "**Art. 10 (práticas manipulativas):** ‘sua sequência está em risco!’ lembra a **urgência fabricada** e a **pressão emocional** do inciso II do parágrafo único. O enquadramento depende do **objetivo ou efeito** da interface sobre as vulnerabilidades cognitivas e etárias do aluno.",
                        "Quem regulamenta e fiscaliza: **ANPD** (art. 11, parágrafo único)."])]},
  },
  "testes": {0: ["q-eca-2-09"], 1: ["q-eca-2-03", "q-eca-2-04"], 2: ["q-eca-2-01", "q-eca-2-02"], 3: ["q-eca-2-07"], 4: ["q-eca-2-05", "q-eca-2-11", "q-eca-2-12", "q-eca-2-08", "q-eca-2-10"]},
  "checklist": ["Recitar os quatro deveres (PPIS) e o conceito de melhor interesse (art. 5º, § 2º).", "Listar os **6 riscos** do art. 6º e os 4 verbos do caput (acesso, exposição, **recomendação**, facilitação de contato).", "Explicar ‘privacidade por padrão’ e por que o padrão **não** pode ser o menos protetivo.", "Dizer os 4 mecanismos de uso excessivo e os 4 deveres da IA conversacional (Decreto)."],
},
"eca-3-idade-e-conteudo": {
  "em30": [
    "Escada de gravidade: **adequado** → **impróprio/inadequado** (condições cumulativas) → **proibido** (verificação de idade e bloqueio).",
    "Verificação de idade **a cada acesso**; **autodeclaração é vedada** nos casos do art. 9º, § 1º.",
    "Lojas de apps e sistemas operacionais dão o **sinal de idade** (sem data de nascimento exata), mas o app mantém **mecanismos próprios**.",
  ],
  "porqueANPD": "Aferir idade é tema de **TI e de privacidade ao mesmo tempo**: biometria, documentos e padrões de uso são dados pessoais. A ANPD precisa equilibrar **proteger a criança** e **não criar vigilância**. Por isso a lei exige minimização e finalidade única (art. 13) e proíbe regulamentação que gere vigilância massiva (art. 34, § 1º).",
  "passos": {
    0: {"inicio": [figura("escada-gravidade.svg", "Escada de gravidade: adequado, impróprio ou inadequado, proibido", "Quanto maior o risco, mais forte a barreira exigida."),
                   analogia("Pense no **porteiro de uma casa noturna**: ele confere o documento **na entrada, toda vez**. Não basta o cliente dizer ‘sou maior de idade’ (isso seria a autodeclaração, vedada pelo art. 9º, § 1º).")]},
    3: {"inicio": [figura("fluxo-sinal-idade.svg", "Fluxo do sinal de idade: usuário, loja ou sistema operacional, aplicativo", "A loja ou o sistema operacional ‘sabe’ a idade e repassa só o necessário; o aplicativo ainda responde pelo seu produto.")],
         "fim": [caso("loja, jogo e pais", "Maria, 14 anos, tenta baixar o jogo ‘Arena X’, que tem caixas de recompensa (loot boxes) e chat aberto. A loja de aplicativos do celular já sabe que Maria é adolescente.",
                      "Quem faz o quê, segundo a lei e o decreto?",
                      ["A **loja/sistema operacional** afere a idade de forma proporcional e fornece o **sinal de idade** ao jogo por API, **gratuitamente** e sem data de nascimento exata (art. 12, III; Decreto, art. 25).",
                       "O **download** por adolescente depende de **consentimento livre e informado dos pais**; o silêncio não vale (art. 12, § 2º).",
                       "O **jogo** recebe o sinal e **adequa a experiência** (Decreto, art. 26), mas mantém **mecanismos próprios**. Com loot boxes, deve **verificar a idade** ou oferecer versão sem elas (Decreto, art. 23); com chat, deve limitar interações por padrão (art. 21, parágrafo único).",
                       "Todos respondem **solidariamente** pela proteção (art. 15)."])]},
    4: {"fim": [anpd("A ANPD pode **disciplinar a certificação** de soluções de aferição de idade (Decreto, art. 30) e determinar medidas contra **tentativas de burlar** os mecanismos (art. 29), sempre sem vigilância massiva e com abordagem responsiva. É um trabalho de **regulação técnica**: padrões, testes e auditoria.", "Na prática da ANPD: certificação e anticircunvenção")]},
  },
  "testes": {0: ["q-eca-3-01", "q-eca-3-02", "q-eca-3-03"], 1: ["q-eca-3-11", "q-eca-3-12", "q-eca-3-10"], 2: ["q-eca-3-04", "q-eca-3-13"], 3: ["q-eca-3-06", "q-eca-3-07", "q-eca-3-08", "q-eca-3-15"], 4: ["q-eca-3-05", "q-eca-3-09", "q-eca-3-14"]},
  "checklist": ["Diferenciar impróprio/inadequado de **proibido** e dizer a consequência de cada um.", "Explicar por que a verificação é ‘a cada acesso’ e por que a autodeclaração é vedada.", "Distinguir **aferição**, **verificação**, **sinal de idade** e **autodeclaração**.", "Dizer o que a loja/SO faz, o que o aplicativo faz e por que a responsabilidade é **solidária**."],
},
"eca-4-supervisao-jogos-publicidade": {
  "em30": [
    "Os pais ganham ferramentas: limitar tempo, ver contatos de adultos, restringir compras, controlar recomendação e geolocalização (arts. 17 e 18).",
    "**Loot boxes vedadas**; **vedados** perfilamento, análise emocional e RA/RE/RV para publicidade; **vedado** perfil comportamental (art. 26).",
    "Redes sociais: contas **até 16 anos** vinculadas a um responsável (art. 24).",
  ],
  "porqueANPD": "Aqui a lei vira **configuração de produto**: um padrão de supervisão, um botão para desativar a recomendação, um aviso de monitoramento. O especialista vai verificar na prática se o produto entrega o que a lei promete e se os dados usados (geolocalização, comportamento, dados da verificação de idade) respeitam a **minimização** e a **finalidade**.",
  "passos": {
    0: {"inicio": [analogia("Pense no **painel de um carro**: não basta o freio existir. Ele precisa ser **fácil de achar** e **vir ativado**. Do mesmo modo, a supervisão parental deve ser acessível, vir com o mais alto nível de proteção (art. 17, § 4º) e **não** ser enfraquecida por interfaces manipuladoras (art. 18, § 2º).")]},
    4: {"fim": [caso("a conta de 15 anos", "Uma rede social identifica, por mecanismos de verificação, fundados indícios de que uma conta é de um adolescente de 15 anos que não tem conta de responsável vinculada. A rede suspende o acesso e abre um procedimento para o responsável legal comprovar a idade.",
                      "A conduta está de acordo com o art. 24? E o que pode ser feito com os dados da comprovação?",
                      ["Depende do gatilho. O caput do art. 24 exige o vínculo com um responsável até os 16 anos. Já o § 4º manda **suspender** quando há fundados indícios de operação **em desconformidade com os requisitos de idade mínima previstos na legislação**, e o texto do § 4º não diz qual é essa idade mínima: é preciso identificar a regra aplicável ao serviço. Confirmado o gatilho, o procedimento deve ser **célere e acessível**, em que o responsável possa **apresentar apelação e comprovar a idade**, nos termos de regulamento.",
                       "Os dados coletados para confirmar a identificação só podem ser usados para **verificação de idade** (§ 3º; art. 13) e **não** podem alimentar **perfis comportamentais** para publicidade (art. 26).",
                       "A efetividade dos mecanismos de identificação de contas é **avaliada pela ANPD** (§ 2º)."])]},
  },
  "testes": {0: ["q-eca-4-05", "q-eca-4-08", "q-eca-4-11"], 1: ["q-eca-4-06"], 2: ["q-eca-4-03", "q-eca-4-09"], 3: ["q-eca-4-04", "q-eca-4-07", "q-eca-4-10"], 4: ["q-eca-4-01", "q-eca-4-02", "q-eca-4-12", "q-eca-4-13", "q-eca-4-14"]},
  "checklist": ["Citar o que as ferramentas de supervisão devem permitir aos pais (art. 18) e os mínimos do art. 17, § 4º.", "Dizer o que a lei **veda** em jogos e em publicidade (loot box; perfilamento, análise emocional, RA, RE, RV).", "Explicar a regra dos **16 anos** e o procedimento de suspensão de contas.", "Diferenciar os três ‘vedados’ parecidos (arts. 13, 22 e 26)."],
},
"eca-5-violacoes-governanca-sancoes": {
  "em30": [
    "Remover e comunicar **exploração, abuso sexual, sequestro e aliciamento** (art. 27); os relatórios vão à **Polícia Federal**.",
    "Retirada **sem ordem judicial** se a comunicação vier da vítima, do MP, da polícia ou de entidade habilitada; **denúncia anônima é vedada**.",
    "Sanções: advertência (até 30 dias) e multa (até 10% ou R$ 50 mi) pela **ANPD**; suspensão e proibição pelo **Judiciário**.",
  ],
  "porqueANPD": "É a parte da **fiscalização**: relatórios de transparência, processo sancionador e dosimetria. Entender **quem faz o quê** (ANPD, Judiciário, Anatel, CGI.br, Polícia Federal) e os **limites** (proporcionalidade, abordagem responsiva e proibição de vigilância massiva) é o que separa uma ação regulatória sólida de um excesso.",
  "passos": {
    0: {"fim": [caso("a falha na moderação", "Uma plataforma deixa de detectar, em um único dia, um conteúdo de aliciamento, que é removido assim que notificado. Meses depois, relatórios mostram a mesma falha em dezenas de casos, sem ajuste nos sistemas.",
                      "Em qual das duas situações o art. 35 pode ser aplicado?",
                      ["O Decreto 12.880 (art. 40) liga as penalidades do art. 35 à **falha reincidente** nos mecanismos de moderação (negligência ou insuficiência de resposta a violações graves).",
                       "A **falha isolada ou residual**, inerente ao estado da técnica, **não** gera penalidade, observadas proporcionalidade e razoabilidade (art. 40, § 2º).",
                       "A gradação considera gravidade, reincidência, capacidade econômica e finalidade social (art. 35, § 1º). **Advertência e multa:** ANPD. **Suspensão e proibição:** Judiciário (art. 35, § 5º)."])]},
    4: {"inicio": [figura("escada-sancoes.svg", "Escada de sanções do art. 35 e quem aplica cada uma", "Repare na cor da faixa inferior: ANPD aplica as duas primeiras; o Judiciário, as duas últimas.")]},
  },
  "testes": {0: ["q-eca-5-07", "q-eca-5-17", "q-eca-5-13", "q-eca-5-19"], 1: ["q-eca-5-01", "q-eca-5-02", "q-eca-5-18", "q-eca-5-20"], 2: ["q-eca-5-08", "q-eca-5-09"], 3: ["q-eca-5-11", "q-eca-5-15"], 4: ["q-eca-5-03", "q-eca-5-04", "q-eca-5-05", "q-eca-5-06", "q-eca-5-10", "q-eca-5-14", "q-eca-5-16"], 5: ["q-eca-5-12"]},
  "checklist": ["Dizer quem recebe os relatórios de violações graves e o que são ‘falha reincidente’ e ‘falha isolada’.", "Explicar a retirada **sem ordem judicial** e quem pode pedi-la; lembrar que denúncia anônima é vedada.", "Recitar os números do art. 31 (1 milhão, semestral) e do art. 35 (30 dias, 10%, R$ 10–1.000, R$ 50 mi).", "Dizer **quem aplica** cada sanção e o papel da Anatel e do CGI.br no bloqueio."],
},
"eca-6-revisao-e-comparacoes": {
  "em30": [
    "Revise os **números**: 16 anos, 1 milhão, 30 dias, 10%, R$ 50 milhões, 5 anos, 11 proibidos.",
    "Saiba **quem faz o quê**: ANPD, Judiciário, Anatel, CGI.br, Polícia Federal, MGI e Ministério da Justiça.",
    "O ECA Digital conversa com **LGPD, ECA, CDC e Marco Civil**: a ANPD aplica juntas duas camadas: a LGPD e o ECA Digital.",
  ],
  "porqueANPD": "O trabalho da ANPD exige a **conexão entre normas**. Esta aula é um mapa para não confundir quem aplica o quê e para enxergar as **duas camadas** (LGPD e ECA Digital) que a ANPD aplica juntas quando o assunto é dado pessoal de criança ou adolescente.",
  "passos": {
    0: {"inicio": [{"t": "caixa", "tipo": "info", "titulo": "Como a Cebraspe escreve os itens (o que vimos em provas oficiais)", "itens": [
        "**Formato:** na prova do curso de formação da ANATEL (2024), todos os 80 itens eram **Certo/Errado**; na do STJ (2024), também. A ApexBrasil (2022) usou múltipla escolha. O edital da ANPD **ainda não foi publicado**, então o formato não está confirmado.",
        "**Tamanho:** itens curtos (média de cerca de 35 palavras na ANATEL). Só cerca de 1 em cada 8 traz palavras como ‘somente’, ‘apenas’, ‘sempre’ ou ‘qualquer’.",
        "**Em proteção de dados** (ANATEL 2024 e ApexBrasil 2022), os itens trocaram a definição de um princípio pela de outro, misturaram hipóteses em que a lei não se aplica com o alcance geral, exigiram condições cumulativas (comunicação de incidente) e perguntaram natureza jurídica, mandato e composição da ANPD.",
        "**Datas:** nesses cerca de 130 itens (ANATEL e STJ), nenhum perguntou a data de publicação ou de vigência de uma lei. Datas apareceram como **prazo-limite** (por exemplo, 30 de novembro) ou como dado de um caso. É uma amostra pequena, não uma estatística: serve para não exagerar na memorização de datas e para dar peso a **prazos, números, competências e quem faz o quê**.",
        "O Termo de Referência da ANPD pede itens que exijam **análise, interpretação e aplicação**, e uma discursiva com estudo de caso."]}]},
    1: {"inicio": [figura("quem-faz-o-que.svg", "Quem faz o quê no ECA Digital", "A ANPD está no centro, mas depende de outros atores para bloquear, investigar e oferecer soluções públicas.")]},
    2: {"fim": [anpd("Se o assunto é **dado pessoal de criança**, pense em duas camadas: a **LGPD** (base legal, art. 14, melhor interesse, consentimento parental para crianças) e o **ECA Digital** (privacidade por padrão, verificação de idade, supervisão parental, vedações a perfilamento publicitário). A ANPD aplica as duas.", "Na prática da ANPD: duas camadas")]},
  },
  "testes": {1: ["q-eca-6-01"], 2: ["q-eca-6-02", "q-eca-6-03", "q-eca-6-04"]},
  "checklist": ["Recitar os números-chave sem olhar (16 / 1 milhão / semestral / 30 dias / 10% / R$ 50 mi / 5 anos / 11).", "Desenhar de memória quem faz o quê (ANPD, Judiciário, Anatel, CGI.br, PF, MGI, MJSP).", "Dar um exemplo de situação em que LGPD e ECA Digital se aplicam juntos."],
  "caso_final": caso("estudo de caso para treinar a discursiva", "Um aplicativo de bem-estar para adolescentes de 13 a 17 anos tem 2 milhões de usuários no Brasil. Ele coleta localização e tempo de uso, usa recomendação personalizada e um assistente de IA conversacional, e analisa as emoções do usuário para oferecer anúncios.",
                     "Em uma resposta curta (como num estudo de caso), liste as obrigações e vedações aplicáveis e como a ANPD poderia atuar.",
                     ["**Alcance:** produto direcionado ao público infantojuvenil, logo dentro da lei (art. 1º).",
                      "**Privacidade por padrão e supervisão:** configuração mais protetiva (art. 7º); controle sobre recomendação personalizada e restrição à geolocalização, com aviso (art. 17, § 4º, V e VI).",
                      "**IA conversacional:** transparência sobre ser sintético, prevenção de manipulação e avaliação de risco algorítmico (Decreto 12.880, art. 11).",
                      "**Publicidade:** **vedados** o perfilamento e a análise emocional para direcionar anúncios (art. 22) e a criação de perfis comportamentais para esse fim (art. 26).",
                      "**Transparência:** com mais de 1 milhão de usuários na faixa etária, relatórios **semestrais** em português (art. 31) e avaliação de impacto (Decreto, art. 47).",
                      "**LGPD:** tratamento no **melhor interesse** do adolescente e demais regras do art. 14 da LGPD. **ECA Digital:** além disso, relatório de impacto sob requisição da ANPD (art. 16, parágrafo único, da Lei 15.211).",
                      "**Atuação da ANPD:** orientação e regulamentação, fiscalização e, havendo infração, **advertência ou multa** (art. 35, I e II); suspensão e proibição dependem do **Judiciário** (art. 35, § 5º)."]),
},
}
