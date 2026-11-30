#!/usr/bin/env python3
"""Gera ../conteudo/eca-digital/questoes.json (questões originais sobre o ECA Digital, estilo Cebraspe).
Uso: python3 gerar_questoes.py   (escreve 08-questoes.json ao lado deste arquivo)
Cada item: (aula, tipo, dificuldade, enunciado, gabarito, comentário, fonte, [alternativas se ME])
"""
import json, pathlib

L = "Lei 15.211/2025"
U_LEI = "https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/l15211.htm"
U_D880 = "https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/decreto/d12880.htm"
U_D622 = "https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/decreto/d12622.htm"

A1, A2, A3, A4, A5, A6 = ("eca-1-visao-geral", "eca-2-deveres-gerais", "eca-3-idade-e-conteudo",
                          "eca-4-supervisao-jogos-publicidade", "eca-5-violacoes-governanca-sancoes",
                          "eca-6-revisao-e-comparacoes")

def lei(art): return (f"{L}, {art}", U_LEI)
def d880(art): return (f"Decreto 12.880/2026, {art}", U_D880)
def d622(art): return (f"Decreto 12.622/2025, {art}", U_D622)

Q = [
# ---------------- Aula 1 ----------------
(A1, "CE", "fácil", "A Lei 15.211/2025 aplica-se a produto ou serviço de tecnologia da informação direcionado a crianças e a adolescentes no País ou de acesso provável por eles, ainda que o fornecedor desenvolva, fabrique e opere o produto no exterior.", "C",
 "Certo. O art. 1º usa o critério ‘direcionado ou de acesso provável’ e afirma que a lei vale independentemente da localização, do desenvolvimento, da fabricação, da oferta, da comercialização e da operação.", lei("art. 1º")),
(A1, "CE", "médio", "O ECA Digital alcança apenas os produtos e serviços concebidos especificamente para o público infantojuvenil, não se aplicando àqueles que, embora não direcionados a esse público, sejam de acesso provável por ele.", "E",
 "Errado. O art. 1º inclui expressamente os produtos e serviços **de acesso provável** por crianças e adolescentes, mesmo que não sejam direcionados a eles.", lei("art. 1º, caput")),
(A1, "CE", "médio", "Segundo a lei, configura acesso provável por crianças e adolescentes, entre outras situações, o significativo grau de risco à privacidade, à segurança ou ao desenvolvimento biopsicossocial, especialmente em produtos voltados à interação social e ao compartilhamento de informações em larga escala entre usuários.", "C",
 "Certo. É o inciso III do parágrafo único do art. 1º. Os outros dois critérios são a probabilidade de uso e atratividade (I) e a facilidade de acesso e utilização (II).", lei("art. 1º, parágrafo único, III")),
(A1, "CE", "médio", "Para fins do ECA Digital, os conceitos de criança e de adolescente são os do Estatuto da Criança e do Adolescente, e os conceitos de internet, aplicações de internet e terminal são os do Marco Civil da Internet.", "C",
 "Certo. Art. 2º, § 1º: remete ao art. 2º do ECA (Lei 8.069/1990) e ao art. 5º do Marco Civil (Lei 12.965/2014).", lei("art. 2º, § 1º")),
(A1, "CE", "médio", "Perfilamento é o tratamento de dados pessoais realizado exclusivamente de forma automatizada para avaliar aspectos de uma pessoa e classificá-la em perfil.", "E",
 "Errado. O art. 2º, V, define perfilamento como tratamento de dados pessoais **automatizado ou não**. A palavra ‘exclusivamente’ torna o item incorreto.", lei("art. 2º, V")),
(A1, "CE", "fácil", "A monetização, na definição da lei, abrange a remuneração direta ou indireta do usuário pela publicação ou exibição de conteúdo, incluídas as receitas por visualizações, assinaturas, doações, patrocínios, publicidade ou venda de produtos e serviços vinculados.", "C",
 "Certo. Reproduz o art. 2º, XI.", lei("art. 2º, XI")),
(A1, "CE", "médio", "Impulsionamento é a ampliação artificial do alcance de conteúdo que independe de qualquer pagamento, bastando o uso de meios automatizados de priorização.", "E",
 "Errado. O art. 2º, XII, exige que a ampliação artificial do alcance se dê **mediante pagamento pecuniário ou valor estimável em dinheiro**.", lei("art. 2º, XII")),
(A1, "CE", "médio", "A Agência Nacional de Proteção de Dados foi designada pelo Decreto 12.622/2025 como a autoridade administrativa autônoma de proteção dos direitos de crianças e de adolescentes no ambiente digital.", "C",
 "Certo. Art. 2º do Decreto 12.622, de 17/09/2025, em conformidade com o art. 2º, X, da lei.", d622("art. 2º")),
(A1, "CE", "fácil", "O ECA Digital entrou em vigor na data de sua publicação, em 17 de setembro de 2025.", "E",
 "Errado. A lei foi publicada em 17/09/2025, mas entrou em vigor em **17 de março de 2026** (art. 41-A, incluído pela Lei 15.352/2026).", lei("art. 41-A")),
(A1, "CE", "médio", "Os protocolos e padrões técnicos abertos e comuns que permitem a interconexão das redes de computadores que compõem a internet não são considerados produtos ou serviços de tecnologia da informação para os fins do ECA Digital.", "C",
 "Certo. Art. 2º, § 2º.", lei("art. 2º, § 2º")),
(A1, "CE", "difícil", "Nos termos da lei, a atuação protetiva das empresas substitui o dever dos pais de acompanhar o uso da internet pelos filhos, de modo que, havendo ferramentas de supervisão disponíveis, o responsável legal fica desonerado do cuidado ativo.", "E",
 "Errado. O parágrafo único do art. 3º diz que aos pais incumbe o **cuidado ativo e contínuo**, por meio de ferramentas de supervisão parental. A lei **soma** deveres das empresas, não retira o dos pais.", lei("art. 3º, parágrafo único")),
# ---------------- Aula 2 ----------------
(A2, "CE", "fácil", "Os produtos e serviços direcionados a crianças e adolescentes ou de acesso provável por eles devem, por padrão, ser configurados no modelo mais protetivo disponível em relação à privacidade e à proteção de dados pessoais.", "C",
 "Certo. Art. 7º, caput: privacidade e proteção de dados **por padrão** e desde a concepção.", lei("art. 7º")),
(A2, "CE", "médio", "É compatível com o art. 7º da lei o produto que, por padrão, venha com a configuração de privacidade menos protetiva, desde que ofereça ao usuário a opção de ativar posteriormente a configuração mais protetiva.", "E",
 "Errado. O padrão deve ser o **mais protetivo**. O que a lei admite é a escolha informada, pelo usuário, por configurações menos protetivas (§ 1º), e não o inverso.", lei("art. 7º, § 1º")),
(A2, "CE", "médio", "O art. 6º da lei exige medidas razoáveis para prevenir e mitigar riscos de acesso, exposição, recomendação ou facilitação de contato com conteúdos, produtos ou práticas como exploração e abuso sexual, intimidação sistemática virtual e promoção de jogos de azar.", "C",
 "Certo. São incisos I, II e IV do art. 6º. Note que a lei fala também em **recomendação** e **facilitação de contato**.", lei("art. 6º")),
(A2, "CE", "médio", "A adoção das medidas de prevenção previstas no art. 6º pelos fornecedores exime os pais e responsáveis legais, bem como as autoridades administrativas, judiciárias e policiais, de atuarem para impedir a exposição de crianças e adolescentes às situações violadoras.", "E",
 "Errado. O § 1º do art. 6º diz exatamente o contrário: o artigo **não exime** pais, responsáveis, quem se beneficia financeiramente da imagem de crianças e adolescentes, nem as autoridades.", lei("art. 6º, § 1º")),
(A2, "CE", "fácil", "Segundo o Decreto 12.880/2026, o acionamento de novos conteúdos sem solicitação do usuário e a oferta de recompensas pelo tempo de uso são mecanismos de incentivo ao uso excessivo, problemático ou compulsivo.", "C",
 "Certo. Art. 9º, parágrafo único, incisos II e III. Os outros dois são a ocultação de pontos naturais de parada e o aparecimento de notificações excessivas.", d880("art. 9º, parágrafo único")),
(A2, "CE", "médio", "Os fornecedores de agentes conversacionais direcionados a crianças e adolescentes ou de acesso provável por eles devem ser transparentes quanto ao caráter sintético e automatizado da interação, prevenir a manipulação comportamental, avaliar o risco algorítmico e implementar salvaguardas ao desenvolvimento físico, mental e psicossocial.", "C",
 "Certo. É o art. 11 do Decreto 12.880/2026, que atribui à ANPD a regulamentação e a fiscalização desses deveres.", d880("art. 11")),
(A2, "CE", "médio", "A lei exige que os fornecedores informem a faixa etária indicada do produto ou serviço apenas aos pais ou responsáveis legais, no momento da contratação.", "E",
 "Errado. O art. 8º, V, manda informar **extensivamente a todos os usuários** a faixa etária indicada, **no momento do acesso**, conforme a classificação indicativa.", lei("art. 8º, V")),
(A2, "CE", "difícil", "Segundo o Decreto 12.880/2026, uma arquitetura de escolha só é considerada prática manipulativa, enganosa ou coercitiva se tiver sido concebida com o objetivo deliberado de explorar vulnerabilidades cognitivas ou etárias do usuário.", "E",
 "Errado. O art. 10, parágrafo único, fala em táticas que tenham **objetivo ou efeito** de interferir na autonomia decisória ou explorar vulnerabilidades. Basta o **efeito**; a intenção deliberada não é exigida.", d880("art. 10, parágrafo único")),
(A2, "CE", "médio", "A autoridade administrativa autônoma poderá emitir recomendações e orientações sobre as práticas relevantes para o cumprimento das obrigações da lei, considerando assimetrias regulatórias, funcionalidades e nível de risco de cada produto ou serviço.", "C",
 "Certo. Art. 5º, § 3º.", lei("art. 5º, § 3º")),
# ---------------- Aula 3 ----------------
(A3, "CE", "fácil", "Para os conteúdos, produtos ou serviços impróprios, inadequados ou proibidos para menores de 18 anos, a lei exige mecanismos confiáveis de verificação de idade a cada acesso do usuário, vedada a autodeclaração.", "C",
 "Certo. Art. 9º, § 1º.", lei("art. 9º, § 1º")),
(A3, "CE", "fácil", "A declaração do próprio usuário de que tem mais de 18 anos é suficiente, segundo a lei, para cumprir o dever de impedir o acesso de crianças e adolescentes a conteúdo pornográfico.", "E",
 "Errado. O art. 9º, § 1º, **veda a autodeclaração**, e o Decreto 12.880 repete a vedação em vários pontos (arts. 17, 18 e 19).", lei("art. 9º, § 1º")),
(A3, "CE", "médio", "Segundo o Decreto 12.880/2026, a disponibilização de conteúdo, produto ou serviço impróprio ou inadequado ficará condicionada, cumulativamente, à observância da classificação indicativa, à adoção de medidas de segurança por padrão desde a concepção e à disponibilização de ferramentas efetivas de supervisão parental.", "C",
 "Certo. Art. 14, incisos I a III. Repare no advérbio **cumulativamente**.", d880("art. 14")),
(A3, "CE", "médio", "Nos termos do Decreto 12.880/2026, verificação de idade é o gênero que engloba todos os procedimentos para estimar ou inferir a idade, enquanto aferição de idade é a espécie de alto grau de confiabilidade.", "E",
 "Errado. Está invertido. **Aferição** é o termo geral (verificar, estimar ou inferir); **verificação** é o procedimento específico de aferição com **alto grau de confiabilidade** (art. 2º, IV e V).", d880("art. 2º, IV e V")),
(A3, "CE", "médio", "O sinal de idade fornecido por lojas de aplicações e sistemas operacionais deve ficar limitado aos dados estritamente necessários à confirmação da idade mínima exigida, sendo vedado o envio da data de nascimento exata.", "C",
 "Certo. Decreto 12.880, art. 25, § 1º. A lei já exigia minimização e vedava o compartilhamento contínuo, automatizado e irrestrito (art. 12, § 1º).", d880("art. 25, § 1º")),
(A3, "CE", "médio", "A autorização para que uma criança baixe um aplicativo pode ser presumida quando os pais ou responsáveis legais não se manifestarem no prazo fixado pela loja de aplicações.", "E",
 "Errado. O art. 12, § 2º, exige consentimento livre e informado dos pais e **veda a presunção de autorização** na ausência de manifestação.", lei("art. 12, § 2º")),
(A3, "CE", "difícil", "O fato de a loja de aplicativos fornecer o sinal de idade dispensa o fornecedor do aplicativo de manter mecanismos próprios para impedir o acesso indevido de crianças e adolescentes a conteúdos inadequados à sua faixa etária.", "E",
 "Errado. O parágrafo único do art. 14 diz que, **independentemente** das medidas das lojas e dos sistemas operacionais, os fornecedores devem ter mecanismos próprios. O art. 15 reforça a responsabilidade solidária da cadeia.", lei("art. 14, parágrafo único, e art. 15")),
(A3, "CE", "médio", "Os dados coletados para a verificação de idade de crianças e adolescentes só podem ser utilizados para essa finalidade, sendo vedado o seu tratamento para qualquer outro propósito.", "C",
 "Certo. Art. 13.", lei("art. 13")),
(A3, "CE", "médio", "O Ministério da Gestão e da Inovação em Serviços Públicos poderá disponibilizar soluções tecnológicas públicas para verificação de idade, que serão gratuitas para os cidadãos, sem prejuízo da oferta de soluções privadas.", "C",
 "Certo. Decreto 12.880, art. 28 e parágrafo único.", d880("art. 28")),
(A3, "CE", "difícil", "A rede social que disponibilize conteúdo, produto ou serviço proibido para crianças e adolescentes está obrigada a adotar mecanismos efetivos de verificação de idade, não podendo optar por outra alternativa.", "E",
 "Errado. O art. 19 do Decreto dá **duas saídas**: criar versões sem o conteúdo proibido (caso em que a verificação é dispensada) **ou** adotar verificação de idade efetiva, vedada a autodeclaração.", d880("art. 19")),
(A3, "CE", "médio", "O fornecedor de conteúdo pornográfico ou de jogos de azar deve vedar a criação de contas e perfis por crianças e adolescentes e identificar e remover os que tenham sido criados por eles.", "C",
 "Certo. Decreto 12.880, art. 15, § 2º, para os incisos VI a X do § 1º (jogos de azar, loot boxes, pornografia, acompanhantes e serviços de encontros sexuais). A lei já tratava da pornografia no art. 9º, § 3º.", d880("art. 15, § 2º")),
(A3, "CE", "difícil", "De acordo com o Decreto 12.880/2026, equipara-se a conteúdo pornográfico a interação com sistemas que permitam, de forma artificial ou automatizada, diálogos ou troca de imagens de teor sexualmente explícito.", "C",
 "Certo. É o § 4º do art. 16. Ele alcança chatbots e geradores de imagem de teor sexual.", d880("art. 16, § 4º")),
# ---------------- Aula 4 ----------------
(A4, "CE", "fácil", "Os provedores devem garantir que as contas de crianças e adolescentes de até 16 anos de idade estejam vinculadas à conta de um de seus responsáveis legais.", "C",
 "Certo. Art. 24, caput.", lei("art. 24")),
(A4, "CE", "fácil", "A lei exige vinculação à conta de um responsável legal apenas para usuários de até 12 anos de idade incompletos.", "E",
 "Errado. O limite do art. 24 é **16 anos**.", lei("art. 24")),
(A4, "CE", "fácil", "São vedadas as caixas de recompensa oferecidas em jogos eletrônicos direcionados a crianças e a adolescentes ou de acesso provável por eles.", "C",
 "Certo. Art. 20. O Decreto 12.880 (art. 23) diz como cumprir: verificação de idade ou oferta de versão sem loot boxes.", lei("art. 20")),
(A4, "CE", "médio", "A vedação ao uso de técnicas de perfilamento para direcionar publicidade comercial a crianças e adolescentes não se aplica quando houver consentimento dos pais ou responsáveis.", "E",
 "Errado. O art. 22 não prevê exceção por consentimento. Além disso, o art. 22 veda também análise emocional e o uso de realidade aumentada, estendida e virtual para esse fim.", lei("art. 22")),
(A4, "CE", "médio", "Entre as garantias mínimas das configurações-padrão das ferramentas de supervisão parental estão o controle sobre sistemas de recomendação personalizados, com opção de desativação, e a restrição ao compartilhamento da geolocalização.", "C",
 "Certo. Art. 17, § 4º, incisos V e VI.", lei("art. 17, § 4º")),
(A4, "CE", "médio", "Os produtos de monitoramento infantil devem conter mecanismos que informem a criança ou o adolescente, em linguagem apropriada, acerca da realização do monitoramento.", "C",
 "Certo. Art. 19, § 1º.", lei("art. 19, § 1º")),
(A4, "CE", "difícil", "É vedada a criação de perfis comportamentais de crianças e adolescentes para direcionamento de publicidade comercial, vedação que alcança os dados obtidos nos processos de verificação de idade e os dados grupais e coletivos.", "C",
 "Certo. Art. 26.", lei("art. 26")),
(A4, "CE", "médio", "As ferramentas de supervisão parental devem permitir aos pais restringir compras e transações financeiras e identificar os perfis de adultos com os quais a criança ou o adolescente se comunica.", "C",
 "Certo. Art. 18, incisos II e III.", lei("art. 18")),
(A4, "CE", "médio", "Nos jogos eletrônicos que incluam interação entre usuários por mensagens ou troca de conteúdos, as funcionalidades de interação devem, por padrão, ser limitadas, de modo a assegurar o consentimento dos pais.", "C",
 "Certo. Parágrafo único do art. 21, que também remete ao art. 16 da Lei 14.852/2024.", lei("art. 21, parágrafo único")),
(A4, "CE", "difícil", "Segundo o Decreto 12.880/2026, a exigência de autorização judicial para conteúdo monetizado ou impulsionado que explore, de forma habitual, a imagem ou a rotina de criança ou adolescente pode ser substituída por autorização dos pais.", "E",
 "Errado. O art. 34 exige **autorização judicial** nos termos do art. 149 do ECA e manda retirar imediatamente o conteúdo se ela faltar.", d880("art. 34")),
(A4, "CE", "médio", "A submissão, pelo fornecedor, dos mecanismos de supervisão parental à apreciação da autoridade administrativa é obrigatória e constitui pré-requisito para a sua utilização ou para a oferta do produto.", "E",
 "Errado. Art. 17, § 3º: os fornecedores **poderão** submeter os mecanismos à apreciação da autoridade, e isso **não é pré-requisito** para utilizá-los ou para ofertar o produto.", lei("art. 17, § 3º")),
(A4, "CE", "difícil", "Na ausência de conta dos responsáveis legais, o provedor de rede social pode permitir que a criança reduza as configurações de supervisão parental a um nível menos protetivo que o padrão legal.", "E",
 "Errado. O art. 24, § 5º, manda **vedar** a alteração para nível de proteção menor que o padrão dos arts. 3º e 7º.", lei("art. 24, § 5º")),
# ---------------- Aula 5 ----------------
(A5, "CE", "médio", "Os fornecedores devem retirar conteúdo que viole direitos de crianças e adolescentes assim que comunicados pela vítima, por seus representantes, pelo Ministério Público ou por entidades representativas, independentemente de ordem judicial.", "C",
 "Certo. Art. 29, caput. O Decreto 12.880 (art. 43) acrescenta as autoridades policiais.", lei("art. 29")),
(A5, "CE", "médio", "A notificação de conteúdo violador pode ser feita de forma anônima, desde que contenha elementos que permitam a identificação técnica do conteúdo.", "E",
 "Errado. O art. 29, § 2º, exige também a identificação do **autor da notificação**, sob pena de nulidade, e **veda a denúncia anônima**.", lei("art. 29, § 2º")),
(A5, "CE", "fácil", "A sanção de advertência prevista na lei é aplicada com prazo de até 30 dias para adoção de medidas corretivas.", "C",
 "Certo. Art. 35, I.", lei("art. 35, I")),
(A5, "CE", "médio", "A suspensão temporária das atividades do infrator é sanção aplicada diretamente pela autoridade administrativa autônoma, a ANPD.", "E",
 "Errado. Pelo art. 35, § 5º, advertência e multa são aplicadas pela autoridade; **suspensão temporária e proibição** são aplicadas pelo **Poder Judiciário**.", lei("art. 35, § 5º")),
(A5, "CE", "médio", "A multa simples pode chegar a 10% do faturamento do grupo econômico no Brasil no último exercício e, na ausência de faturamento, será de R$ 10,00 a R$ 1.000,00 por usuário cadastrado, limitada a R$ 100 milhões por infração.", "E",
 "Errado. Art. 35, II: o teto da multa é de **R$ 50 milhões** por infração, e não R$ 100 milhões. Os valores são atualizados anualmente pelo IPCA (§ 4º).", lei("art. 35, II")),
(A5, "CE", "médio", "Em caso de empresa estrangeira, a filial, sucursal, escritório ou estabelecimento situado no País responde subsidiariamente pelo pagamento da multa.", "E",
 "Errado. Art. 35, § 2º: a filial, sucursal, escritório ou estabelecimento no País responde **solidariamente**, e não de forma subsidiária.", lei("art. 35, § 2º")),
(A5, "CE", "médio", "Segundo o Decreto 12.880/2026, os relatórios de notificação de conteúdo com indícios de exploração e abuso sexual de crianças e adolescentes são recebidos pela ANPD, que os encaminha às polícias judiciárias.", "E",
 "Errado. A autoridade competente para o recebimento centralizado é a **Polícia Federal**, por meio do **Centro Nacional de Triagem de Notificações** (arts. 36 e 37).", d880("arts. 36 e 37")),
(A5, "CE", "médio", "Os provedores de aplicações direcionadas a crianças e adolescentes ou de acesso provável por eles com mais de cem mil usuários registrados nessa faixa etária devem elaborar relatórios semestrais, em língua portuguesa, publicados em seu sítio eletrônico.", "E",
 "Errado. Art. 31: a obrigação vale para provedores com mais de **um milhão** de usuários registrados na faixa etária, e não de cem mil. Os relatórios são semestrais e em língua portuguesa.", lei("art. 31")),
(A5, "CE", "fácil", "Os relatórios de transparência exigidos pelo art. 31 da lei devem ser elaborados com periodicidade anual.", "E",
 "Errado. A periodicidade é **semestral**.", lei("art. 31")),
(A5, "CE", "médio", "Compete ao CGI.br receber e distribuir às prestadoras de serviços de telecomunicações as ordens judiciais de bloqueio para suspensão temporária ou proibição de atividades, cabendo à Anatel receber as ordens relativas à resolução de nomes sob o domínio .br.", "E",
 "Errado. Os papéis estão trocados. A **Anatel** recebe e distribui às prestadoras de telecomunicações as ordens de bloqueio; o **CGI.br** recebe as ordens relativas à resolução de nomes sob o domínio .br (Decreto 12.622/2025, art. 3º, § 1º, I e II).", d622("art. 3º, § 1º")),
(A5, "CE", "difícil", "A regulamentação da lei pode autorizar a implantação de mecanismos de vigilância massiva, desde que o objetivo seja a proteção integral de crianças e adolescentes.", "E",
 "Errado. O art. 34, § 1º, e o parágrafo único do art. 37 vedam, **em nenhuma hipótese**, a regulamentação que autorize ou resulte em vigilância massiva, genérica ou indiscriminada.", lei("art. 34, § 1º, e art. 37, parágrafo único")),
(A5, "CE", "médio", "Os fornecedores de produtos ou serviços de tecnologia da informação devem manter representante legal no País, com poderes para receber citações, intimações e notificações em ações judiciais e procedimentos administrativos.", "C",
 "Certo. Art. 40.", lei("art. 40")),
(A5, "CE", "difícil", "De acordo com o Decreto 12.880/2026, a falha isolada ou residual, inerente ao estado da técnica e à natureza da operação, não enseja a aplicação das penalidades pelo descumprimento do dever de remover e comunicar conteúdos de aparente exploração e abuso sexual.", "C",
 "Certo. Art. 40, § 2º. As penalidades do art. 35 incidem quando há **falha reincidente** nos mecanismos de moderação.", d880("art. 40")),
(A5, "CE", "difícil", "Os valores das multas aplicadas com base na lei são destinados ao Tesouro Nacional, sem vinculação a políticas de proteção de crianças e adolescentes.", "E",
 "Errado. O art. 36-A destina as multas, por cinco anos, ao **Fundo Nacional para a Criança e o Adolescente**, com uso obrigatório em políticas e projetos de proteção de crianças e adolescentes.", lei("art. 36-A")),
(A5, "CE", "difícil", "Os serviços com controle editorial ficam dispensados de cumprir algumas obrigações da lei desde que observem a classificação indicativa, ofereçam transparência na classificação etária, disponibilizem mecanismos de mediação parental e ofereçam canais acessíveis para denúncias de conteúdos em desconformidade.", "C",
 "Certo. Art. 39, § 1º. É a aplicação da proporcionalidade ao grau de interferência do fornecedor sobre os conteúdos.", lei("art. 39, § 1º")),
# ---------------- Múltipla escolha ----------------
(A5, "ME", "fácil", "Quanto às sanções do art. 35 da Lei 15.211/2025, assinale a alternativa correta.", "C",
 "Letra C. Advertência e multa são aplicadas pela autoridade administrativa (ANPD); suspensão temporária e proibição de exercício das atividades são aplicadas pelo Poder Judiciário (art. 35, § 5º).", lei("art. 35, § 5º"),
 ["Todas as sanções são aplicadas exclusivamente pela ANPD, sem participação do Poder Judiciário.", "A multa simples é limitada a 1% do faturamento do grupo econômico no Brasil.", "A advertência e a multa são aplicadas pela autoridade administrativa; a suspensão temporária e a proibição, pelo Poder Judiciário.", "A advertência fixa prazo de até 90 dias para medidas corretivas.", "O valor das multas é destinado ao orçamento da própria autoridade administrativa."]),
(A2, "ME", "médio", "De acordo com o Decreto 12.880/2026, NÃO constitui mecanismo de incentivo ao uso excessivo, problemático ou compulsivo de produtos ou serviços de tecnologia da informação:", "E",
 "Letra E. Os quatro mecanismos do art. 9º, parágrafo único, são: ocultação de pontos naturais de parada, acionamento de novos conteúdos sem solicitação, oferta de recompensas pelo tempo de uso e notificações excessivas. Ferramenta de limite de tempo é, ao contrário, uma **salvaguarda** (lei, art. 17, IV).", d880("art. 9º, parágrafo único"),
 ["a ocultação de pontos naturais de parada.", "o acionamento de novos conteúdos sem solicitação do usuário.", "a oferta de recompensas pelo tempo de uso.", "o aparecimento de notificações excessivas.", "a disponibilização de ferramenta que permita limitar o tempo de uso."]),
(A5, "ME", "médio", "Os relatórios de notificação de conteúdo com indícios de infrações penais ligadas à exploração, ao abuso ou ao aliciamento sexual de crianças e adolescentes são recebidos, de forma centralizada, pelo(a):", "D",
 "Letra D. Decreto 12.880, arts. 36 e 37: Polícia Federal, por meio do Centro Nacional de Triagem de Notificações.", d880("arts. 36 e 37"),
 ["ANPD.", "Ministério Público Federal.", "Ministério da Justiça e Segurança Pública.", "Polícia Federal.", "Anatel."]),
(A4, "ME", "fácil", "Segundo o ECA Digital, as contas de crianças e adolescentes devem estar vinculadas à conta de um dos responsáveis legais até a idade de:", "C",
 "Letra C. Art. 24, caput: até 16 anos.", lei("art. 24"),
 ["12 anos.", "14 anos.", "16 anos.", "17 anos.", "18 anos."]),
(A1, "ME", "médio", "Segundo o parágrafo único do art. 1º da Lei 15.211/2025, caracteriza o acesso provável por crianças e adolescentes:", "C",
 "Letra C. As situações legais são: probabilidade de uso e atratividade (I), facilidade de acesso e utilização (II) e significativo grau de risco à privacidade, à segurança ou ao desenvolvimento biopsicossocial (III). Gratuidade, cadastro com data de nascimento, idioma ou declaração nos termos de uso não constam do rol.", lei("art. 1º, parágrafo único"),
 ["a gratuidade do serviço para o usuário final.", "a exigência de cadastro com data de nascimento.", "o significativo grau de risco à privacidade, à segurança ou ao desenvolvimento biopsicossocial, especialmente em serviços de interação social em larga escala.", "a existência de versão do produto em língua portuguesa.", "a declaração, nos termos de uso, de que o público-alvo é adulto."]),
(A3, "ME", "médio", "Acerca da aferição, da verificação e da autodeclaração de idade, segundo o Decreto 12.880/2026, assinale a opção correta.", "B",
 "Letra B. Aferição é o termo geral; verificação é a espécie de alto grau de confiabilidade; sinal de idade atesta a idade sem revelar dados adicionais; autodeclaração é a indicação feita pelo próprio usuário, sem evidências adicionais (art. 2º, IV a VII).", d880("art. 2º, IV a VII"),
 ["Verificação de idade é o termo geral que inclui a autodeclaração do usuário.", "Aferição de idade é o termo geral; verificação é o procedimento específico de alto grau de confiabilidade.", "Sinal de idade é a data de nascimento exata do usuário, enviada pela loja de aplicações.", "Autodeclaração de idade é método que dispensa evidências, sendo admitida em qualquer hipótese de conteúdo proibido.", "Aferição de idade é espécie de verificação, limitada à análise documental."]),
(A5, "ME", "difícil", "Sobre a retirada de conteúdo que viola direitos de crianças e adolescentes (art. 29 da lei e arts. 43 e 44 do Decreto 12.880/2026), é correto afirmar que:", "A",
 "Letra A. A retirada independe de ordem judicial quando a comunicação vem das fontes legitimadas; a denúncia anônima é vedada (art. 29, § 2º); a ANPD habilita as entidades da sociedade civil (decreto, art. 44) e conteúdos jornalísticos ou sob controle editorial ficam fora do procedimento (§ 4º).", lei("art. 29"),
 ["a retirada deve ocorrer independentemente de ordem judicial quando a denúncia for feita por legitimados, como a vítima, o Ministério Público ou entidade habilitada pela ANPD.", "a retirada somente é obrigatória após ordem judicial específica.", "a denúncia anônima é admitida, desde que o conteúdo seja identificado tecnicamente.", "os conteúdos jornalísticos sujeitam-se ao mesmo procedimento de retirada que os demais conteúdos.", "a habilitação das entidades representativas compete ao Ministério Público."]),
(A6, "ME", "médio", "A respeito das competências no âmbito do ECA Digital, assinale a alternativa correta.", "E",
 "Letra E. O Decreto 12.622/2025 atribui à Anatel o recebimento e a distribuição das ordens judiciais de bloqueio às prestadoras de conexão, e ao CGI.br as ordens relativas ao domínio .br.", d622("art. 3º"),
 ["A Anatel aplica as multas previstas na lei.", "O CGI.br fiscaliza o cumprimento da lei em todo o território nacional.", "O Ministério da Gestão e da Inovação aplica a suspensão temporária das atividades.", "A Polícia Federal habilita as entidades de defesa de direitos de crianças e adolescentes para denunciar conteúdo.", "A Anatel e o CGI.br recebem as ordens judiciais de bloqueio, cada qual na sua esfera, conforme o Decreto 12.622/2025."]),
(A6, "CE", "difícil", "Em situação que envolva o tratamento de dados pessoais de uma criança por um aplicativo, a ANPD poderá aplicar tanto a LGPD, que trata de dados de crianças e adolescentes em seu art. 14, quanto o ECA Digital, que exige, entre outras medidas, privacidade por padrão, vedação ao perfilamento publicitário e relatório de impacto sob requisição da autoridade.", "C",
 "Certo. A própria Lei 15.211 remete à LGPD em vários dispositivos (arts. 3º, 7º, 12, 16 e 31) e reforça o relatório de impacto no art. 16, parágrafo único. Há **duas camadas** normativas.", lei("arts. 3º, 7º, 16 e 31")),
(A6, "CE", "médio", "O Decreto 12.880/2026 instituiu a Política Nacional de Promoção e Proteção dos Direitos da Criança e do Adolescente no Ambiente Digital e autorizou a criação, no âmbito da ANPD, do Centro Nacional de Triagem de Notificações.", "E",
 "Errado. O decreto institui a política (art. 1º, II) e autoriza a criação do Centro Nacional de Triagem de Notificações, mas **no âmbito da Polícia Federal** (art. 37), e não da ANPD. É a PF que recebe os relatórios de conteúdo com indício de crime.", d880("art. 1º, II")),
# ---------------- Questões de situação (estilo estudo de caso) ----------------
(A1, "CE", "médio", "Um aplicativo de vídeos curtos informa, em seus termos de uso, que é destinado a maiores de 18 anos, mas é muito popular entre adolescentes, tem cadastro simples e permite conversas privadas entre desconhecidos. Esse aplicativo pode ser considerado de acesso provável por crianças e adolescentes, ainda que a empresa responsável esteja sediada no exterior.", "C",
 "Certo. O art. 1º usa critérios objetivos de **acesso provável** (atratividade, facilidade de acesso e risco) e se aplica independentemente da localização do fornecedor. A declaração de ‘18+’ nos termos de uso não afasta, por si só, a análise desses critérios.", lei("art. 1º, caput e parágrafo único")),
(A1, "CE", "fácil", "A Lei 15.211/2025 criou a ANPD e lhe atribuiu a função de fiscalizar o cumprimento do ECA Digital em todo o território nacional.", "E",
 "Errado. A lei define a ‘autoridade administrativa autônoma’ como entidade da administração pública já criada por lei (art. 2º, X) e a incumbe de fiscalizar (art. 34). Quem a designou foi o **Decreto 12.622/2025**: a ANPD já existia.", d622("art. 2º")),
(A2, "CE", "médio", "Uma plataforma que inicia automaticamente o próximo vídeo para usuários adolescentes e envia notificações em excesso adota práticas que o Decreto 12.880/2026 enquadra como mecanismos de incentivo ao uso excessivo, problemático ou compulsivo.", "C",
 "Certo. Reprodução automática equivale ao ‘acionamento de novos conteúdos sem solicitação’ e as notificações excessivas também constam do rol do art. 9º, parágrafo único.", d880("art. 9º, parágrafo único")),
(A2, "CE", "difícil", "Um assistente de inteligência artificial conversacional acessível a adolescentes pode apresentar-se como se fosse uma pessoa, desde que o conteúdo das respostas seja adequado à faixa etária.", "E",
 "Errado. O art. 11 do Decreto 12.880 exige **transparência sobre o caráter sintético e automatizado** da interação. Conteúdo adequado não substitui esse dever.", d880("art. 11, inciso I")),
(A3, "CE", "difícil", "Uma loja de aplicativos que repassa aos aplicativos a data de nascimento completa do usuário, para facilitar a verificação de idade, atende ao art. 25 do Decreto 12.880/2026.", "E",
 "Errado. O sinal de idade deve ficar limitado ao estritamente necessário para confirmar a idade mínima exigida, sendo **vedado o envio de data de nascimento exata**, da identidade civil ou de dados de perfilamento.", d880("art. 25, § 1º")),
(A3, "CE", "médio", "Os provedores de lojas de aplicações e de sistemas operacionais devem possibilitar, por API segura e pautada pela proteção da privacidade desde o padrão, o fornecimento de sinal de idade aos provedores de aplicações, exclusivamente para o cumprimento das finalidades da lei.", "C",
 "Certo. Art. 12, III. O § 1º ainda exige minimização de dados e veda o compartilhamento contínuo, automatizado e irrestrito.", lei("art. 12, III e § 1º")),
(A4, "CE", "médio", "Diante de fundados indícios de que uma conta de rede social é operada por adolescente em desconformidade com a idade mínima, o provedor deve suspender o acesso e assegurar procedimento célere e acessível para que o responsável legal apresente apelação e comprove a idade, nos termos de regulamento.", "C",
 "Certo. Art. 24, § 4º. Os dados coletados para confirmar a identificação só podem ser usados para verificação de idade (§ 3º).", lei("art. 24, §§ 3º e 4º")),
(A5, "CE", "difícil", "Se um fornecedor deixa de remover, uma única vez e por limitação do estado da técnica, um conteúdo de aliciamento de criança, sujeita-se de imediato às penalidades do art. 35 da lei.", "E",
 "Errado. O Decreto 12.880 (art. 40, § 2º) afasta as penalidades em caso de **falha isolada ou residual**, inerente ao estado da técnica e à natureza da operação. As penalidades do art. 35 incidem quando há **falha reincidente** nos mecanismos de moderação.", d880("art. 40")),
(A5, "CE", "médio", "Entidades representativas da sociedade civil de defesa dos direitos de crianças e adolescentes habilitadas pela ANPD podem comunicar conteúdo violador, hipótese em que a retirada deve ocorrer independentemente de ordem judicial.", "C",
 "Certo. Art. 29 da lei e arts. 43 e 44 do Decreto 12.880, que atribuem à ANPD a habilitação dessas entidades.", d880("arts. 43 e 44")),
(A6, "CE", "médio", "No processo decisório, a autoridade administrativa autônoma do ECA Digital deve observar as normas do Capítulo I da Lei 13.848/2019, a lei das agências reguladoras.", "C",
 "Certo. Art. 2º, X, da Lei 15.211/2025.", lei("art. 2º, X")),
]

itens = []
cont = {}
for q in Q:
    aula, tipo, dif, enun, gab, com, fonte = q[:7]
    n = cont.get(aula, 0) + 1
    cont[aula] = n
    item = {
        "id": f"q-eca-{aula.split('-')[1]}-{n:02d}",
        "modulo": "eca-digital",
        "aula": aula,
        "ordem": len(itens) + 1,
        "tipo": tipo,
        "dificuldade": dif,
        "enunciado": enun,
        "gabarito": gab,
        "comentario": com,
        "fonte": {"rotulo": fonte[0], "url": fonte[1]},
    }
    if tipo == "ME":
        item["alternativas"] = q[7]
    itens.append(item)

# validações
for it in itens:
    assert it["tipo"] in ("CE", "ME")
    if it["tipo"] == "CE":
        assert it["gabarito"] in ("C", "E"), it["id"]
    else:
        assert it["gabarito"] in "ABCDE" and len(it["alternativas"]) == 5, it["id"]
assert len({i["id"] for i in itens}) == len(itens)

out = pathlib.Path(__file__).resolve().parent.parent / "conteudo" / "eca-digital" / "questoes.json"
out.write_text(json.dumps({"questoes": itens}, ensure_ascii=False, indent=1), encoding="utf-8")
print(len(itens), "questões:", {k: v for k, v in sorted(cont.items())})
