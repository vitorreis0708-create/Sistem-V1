// ====== CAMINHO DO LOUCO - Núcleo do jogo ======
// Responsável por: estado, salvamento local, migração de versões antigas,
// XP, níveis, moedas, atributos, sequências, inventário, conquistas,
// títulos, recompensas por nível, histórico e backup.

import {
  ATTRIBUTES, ATTR_ORDER, CATEGORIES, CAT_MAP,
  FREQ, ITEMS, ACHIEVEMENTS, TITLES, RARITIES,
  xpToNext, attrXpToNext, currentSeqNum, attrLv, maxStreak,
  calcMissionXp, levelCoins,
} from './config.js';

export { ATTRIBUTES, ATTR_ORDER, CATEGORIES, CAT_MAP,
  FREQ, ITEMS, ACHIEVEMENTS, TITLES, RARITIES,
  xpToNext, attrXpToNext, currentSeqNum, attrLv, maxStreak,
  calcMissionXp, levelCoins };

export const KEY = 'caminhoLouco_save_v3';

// ---------- CLASSES (cada uma com sua própria linha de sequências) ----------
export const CLASSES = [
  { name: 'Guerreiro', ico: '⚔️', desc: 'Ação e força bruta', coreAttr: 'forca',
    sequences: {
      9:  { name: 'Noviço', ico: '🪖', desc: 'Passos iniciais da coragem e do corpo em movimento.', objectives: ['Levante-se e aja todos os dias', 'Treine força e consistência', 'Aceite o desconforto do início'], missions: ['Concluir 3 treinos físicos', 'Acordar cedo por uma semana', 'Vencer uma tarefa difícil'], traits: ['⚔️ Coragem', '💪 Força', '🎯 Disciplina'], reward: 'Emblema do Início' },
      8:  { name: 'Militante', ico: '⚔️', desc: 'Compromisso real com o próprio treinamento.', objectives: ['Cumprir cronograma de treino', 'Proteger sua rotina', 'Buscar superação'], missions: ['Treinar 5 dias na semana', 'Registrar cada treino', 'Testar seu limite'], traits: ['🎯 Disciplina', '🔥 Determinação', '🛡️ Resistência'], reward: 'Gravata do Combatente' },
      7:  { name: 'Lutador', ico: '🥊', desc: 'O corpo responde e a mente aprende a lutar.', objectives: ['Domar a própria força', 'Superar barreiras físicas', 'Treinar técnica'], missions: ['Sessão de técnica nova', 'Quebrar recorde pessoal', 'Treinar com intensidade'], traits: ['💪 Força', '⚡ Agilidade', '🔥 Determinação'], reward: 'Estandarte do Lutador' },
      6:  { name: 'Campeão', ico: '🏆', desc: 'Vitórias reais começam dentro de você.', objectives: ['Vencer um desafio difícil', 'Consolidar hábitos', 'Liderar pelo exemplo'], missions: ['Concluir meta de dias', 'Liderar uma atividade', 'Vencer obstáculo real'], traits: ['👑 Liderança', '💪 Força', '🎯 Disciplina'], reward: 'Taça do Campeão' },
      5:  { name: 'Herói', ico: '🦸', desc: 'Sua força passa a inspirar quem está ao redor.', objectives: ['Proteger a rotina dos outros', 'Agir com grandeza', 'Mantenha a postura'], missions: ['Apoiar alguém no treino', 'Executar semana perfeita', 'Ação de liderança'], traits: ['👑 Liderança', '🔥 Determinação', '💪 Força'], reward: 'Capa do Herói' },
      4:  { name: 'Lenda', ico: '📜', desc: 'Sua disciplina começa a virar estória.', objectives: ['Transcender limites diários', 'Registrar conquistas', 'Inspirar'], missions: ['Mês de treino contínuo', 'Documentar sua jornada', 'Engajar novatos'], traits: ['🎯 Disciplina', '👑 Liderança', '🔥 Determinação'], reward: 'Tomos da Lenda' },
      3:  { name: 'Paladino', ico: '🛡️', desc: 'Força a serviço de um propósito maior.', objectives: ['Direcionar a força com honra', 'Proteger princípios', 'Servir o caminho'], missions: ['Ação de honra complexa', 'Manter códigos por 21 dias', 'Proteger canais'], traits: ['🛡️ Constância', '👑 Liderança', '💪 Força'], reward: 'Voto do Paladino' },
      2:  { name: 'Colosso', ico: '🗿', desc: 'Uma presença que não se abala.', objectives: ['Estabilidade inabalável', 'Impacto duradouro', 'Consistência total'], missions: ['Rotina inabalável por mês', 'Projeto de longa duração', 'Vencer crise de rotina'], traits: ['💪 Força', '🧠 Inteligência', '🔥 Determinação'], reward: 'Ruínas de Titã' },
      1:  { name: 'Titã', ico: '🌋', desc: 'Entre poucos que vivem o que treinam.', objectives: ['Viver os princípios', 'Ensinar o caminho', 'Nunca recuar'], missions: ['Mentoria de um aspirante', 'Feito extremo sustentável', 'Ano de consistência'], traits: ['👑 Liderança', '💪 Força', '🧠 Inteligência'], reward: 'Trono de Titã' },
      0:  { name: 'O Invicto', ico: '♾️', desc: 'O caminho completo. Você é a própria lenda.', objectives: ['Transcender o que te definia', 'Ser o padrão', 'Deixar legado'], missions: ['Legado de treino', 'Ritual de caminho completo', 'Inspirar gerações'], traits: ['♾️ Tudo', '🔥 Suprema', '👑 Lenda'], reward: 'Invocação do Invicto' },
    },
  },
  { name: 'Mago', ico: '🔮', desc: 'Conhecimento arcano', coreAttr: 'inteligencia',
    sequences: {
      9:  { name: 'Aprendiz', ico: '🎓', desc: 'Os primeiros feitiços nascem da leitura e da dúvida.', objectives: ['Estudar todos os dias', 'Fazer perguntas profundas', 'Anotar o que aprende'], missions: ['Estudar 30 minutos', 'Ler um capítulo novo', 'Registrar aprendizados'], traits: ['🧠 Inteligência', '🎯 Disciplina', '✨ Curiosidade'], reward: 'Grimório do Aprendiz' },
      8:  { name: 'Estudioso', ico: '📖', desc: 'O conhecimento vira rotina e a rotina vira poder.', objectives: ['Consolidar rotina de estudo', 'Conectar saberes', 'Praticar o aprendido'], missions: ['Estudar 5 dias na semana', 'Resumir um tema', 'Aplicar novo conceito'], traits: ['🧠 Inteligência', '🎯 Disciplina', '🧩 Estratégia'], reward: 'Pena Arcanal' },
      7:  { name: 'Invocador', ico: '🌙', desc: 'Você passa a convocar resultados a partir do saber.', objectives: ['Transformar estudo em resultado', 'Usar conhecimento na prática', 'Expandir horizontes'], missions: ['Projeto prático', 'Ensino a alguém', 'Explorar área nova'], traits: ['🎨 Criatividade', '🧠 Inteligência', '🗣️ Comunicação'], reward: 'Círculo de Invocação' },
      6:  { name: 'Arcanista', ico: '🔮', desc: 'Seus saberes se entrelaçam em uma teia poderosa.', objectives: ['Integrar áreas do saber', 'Resolver problemas complexos', 'Dominar métodos'], missions: ['Problema multicamadas', 'Método de estudo avançado', 'Síntese de saberes'], traits: ['🧠 Inteligência', '🧩 Estratégia', '🗣️ Comunicação'], reward: 'Chave Arcanística' },
      5:  { name: 'Feiticeiro', ico: '🪄', desc: 'O conhecimento se torna intuição e rapidamente.', objectives: ['Decidir com clareza', 'Ensinar sua arte', 'Domar a complexidade'], missions: ['Decisão difícil documentada', 'Aula criada', 'Domínio de expert'], traits: ['🧠 Inteligência', '👑 Liderança', '🎨 Criatividade'], reward: 'Varinha do Feiticeiro' },
      4:  { name: 'Encantador', ico: '✨', desc: 'Você encanta o mundo com o que sabe fazer.', objectives: ['Criar algo memorável', 'Comunicar com brilho', 'Transformar ambientes'], missions: ['Obra de criação', 'Apresentação marcante', 'Conteúdo que encanta'], traits: ['🎨 Criatividade', '🗣️ Comunicação', '🧠 Inteligência'], reward: 'Doce Encanto' },
      3:  { name: 'Arquimago', ico: '🌀', desc: 'Domínio profundo e visão de longo alcance.', objectives: ['Sistema próprio de saber', 'Visão de longo prazo', 'Ensino avançado'], missions: ['Sistema de conhecimento', 'Plano anual de estudo', 'Mentoria'], traits: ['🧠 Inteligência', '👑 Liderança', '🧩 Estratégia'], reward: 'Tomo do Arquimago' },
      2:  { name: 'Oráculo', ico: '🔭', desc: 'Você antecipa e molda o futuro com clareza.', objectives: ['Antecipar padrões', 'Preparar cenários', 'Sabedoria aplicada'], missions: ['Leitura de tendências', 'Plano de contingência', 'Decisão oracular'], traits: ['👁️ Percepção', '🧠 Inteligência', '🧩 Estratégia'], reward: 'Olho do Oráculo' },
      1:  { name: 'Mago Supremo', ico: '🌌', desc: 'O saber supremo já é parte de quem você é.', objectives: ['Síntese total do saber', 'Influência sábia', 'Proteção do conhecimento'], missions: ['Obra síntese', 'Julgamento sábio', 'Crucial mental'], traits: ['🧠 Supremo', '👑 Liderança', '✨ Luz'], reward: 'Corona de Saber' },
      0:  { name: 'O Onisciente', ico: '☸️', desc: 'Não há mais fronteira entre saber e ser.', objectives: ['Ser o próprio conhecimento', 'Legado de sabedoria', 'Disseminar luz'], missions: ['Templo de saber', 'Ensinar o caminho', 'Legado eterno'], traits: ['☸️ Total', '🌌 Infinito', '🕯️ Sabedoria'], reward: 'Onisciência' },
    },
  },
  { name: 'Estrategista', ico: '♟️', desc: 'Mente calculista', coreAttr: 'inteligencia',
    sequences: {
      9:  { name: 'Observador', ico: '👁️', desc: 'Ver com atenção é o primeiro movimento.', objectives: ['Observar antes de agir', 'Mapear a rotina', 'Anotar padrões'], missions: ['Registrar um dia completo', 'Observar um processo', 'Anotar gatilhos'], traits: ['👁️ Percepção', '🧠 Inteligência', '🧩 Estratégia'], reward: 'Olho do Observador' },
      8:  { name: 'Analista', ico: '📈', desc: 'Os dados do seu dia viram inteligência.', objectives: ['Analisar os números', 'Encontrar padrões', 'Planejar ações'], missions: ['Revisar semana em dados', 'Encontrar 3 padrões', 'Plano de 7 dias'], traits: ['🧩 Estratégia', '🧠 Inteligência', '🎯 Disciplina'], reward: 'Prancha de Análise' },
      7:  { name: 'Tático', ico: '🗺️', desc: 'Cada jogada agora tem intenção e timing.', objectives: ['Planejar o dia', 'Posicionar recursos', 'Controlar o tempo'], missions: ['Plano de dia por escrito', 'Bloco de foco tático', 'Ajuste de rotina'], traits: ['🧩 Estratégia', '⏳ Gestão de tempo', '🎯 Disciplina'], reward: 'Mapa Tático' },
      6:  { name: 'Planejador', ico: '🎯', desc: 'Você constrói o futuro em etapas dominadas.', objectives: ['Plano de longo prazo', 'Quebrar metas', 'Prever riscos'], missions: ['Plano de 30 dias', 'Dividir meta em etapas', 'Mitigar um risco'], traits: ['🧩 Estratégia', '🧠 Inteligência', '👑 Liderança'], reward: 'Bússola do Planejador' },
      5:  { name: 'Comandante', ico: '⚔️', desc: 'Estratégia vira liderança e execução firme.', objectives: ['Liderar execução', 'Delegar com clareza', 'Resultado concreto'], missions: ['Dirigir um projeto', 'Delegar tarefas', 'Concluir plano'], traits: ['👑 Liderança', '🧩 Estratégia', '🗣️ Comunicação'], reward: 'Estoque de Comando' },
      4:  { name: 'Arquiteto de Jogadas', ico: '🧬', desc: 'Você desenha jogadas que se encaixam perfeitamente.', objectives: ['Criar sistemas próprios', 'Otimizar processos', 'Pensar vários passos à frente'], missions: ['Sistema de produtividade', 'Otimizar um processo', 'Jogada em série'], traits: ['🧩 Estratégia', '🎨 Criatividade', '🧠 Inteligência'], reward: 'Planta de Jogadas' },
      3:  { name: 'Mestre da Estratégia', ico: '♟️', desc: 'Pressão vira combustível para escolhas precisas.', objectives: ['Decidir sob pressão', 'Transformar caos em plano', 'Caminho duplo'], missions: ['Decisão de crise', 'Plano B criado', 'Cenário de pressão'], traits: ['🌑 Controle Emocional', '🧩 Estratégia', '🔥 Determinação'], reward: 'Xadrez Dourado' },
      2:  { name: 'Cérebro das Sombras', ico: '🌒', desc: 'Você enxerga o que ninguém mais vê.', objectives: ['Ler intenções', 'Mover peças sutis', 'Prever consequências'], missions: ['Análise profunda', 'Movimento silencioso', 'Antecipar efeito'], traits: ['👁️ Percepção', '🧠 Inteligência', '🧩 Estratégia'], reward: 'Manto das Sombras' },
      1:  { name: 'Grande Mestre', ico: '♛', desc: 'Cada movimento seu já contém a partida inteira.', objectives: ['Domínio total do tabuleiro', 'Ensinar estratégia', 'Perfeição calma'], missions: ['Partida de longo prazo', 'Mentoria estratégica', 'Execução impecável'], traits: ['♛ Estratégia', '👑 Liderança', '🌑 Calma'], reward: 'Coroa do Grande Mestre' },
      0:  { name: 'O Infalível', ico: '🎲', desc: 'Não é sorte: é pura antecipação absoluta.', objectives: ['Prever e vencer', 'Legado de jogadas', 'Viver o plano'], missions: ['Vida planejada', 'Jogada final', 'Caminho infalível'], traits: ['🎲 Total', '♟️ Eterno', '👁️ Tudo'], reward: 'Perfeição' },
    },
  },
  { name: 'Monge', ico: '🤲', desc: 'Equilíbrio e foco', coreAttr: 'percepcao',
    sequences: {
      9:  { name: 'Iniciante da Luz', ico: '🕯️', desc: 'O silêncio interior começa com pequenos rituais.', objectives: ['Respirar com consciência', 'Meditar um pouco', 'Notar a mente'], missions: ['5 minutos de meditação', 'Respiração profunda', 'Pausa consciente'], traits: ['🌑 Controle Emocional', '🎯 Disciplina', '🧠 Atenção'], reward: 'Vela da Primeira Luz' },
      8:  { name: 'Disciplinado', ico: '🎋', desc: 'A constância molda quem você é por dentro.', objectives: ['Rotina sagrada', 'Foco no presente', 'Prática diária'], missions: ['Meditação diária', 'Ritual de manhã', 'Foco sem distração'], traits: ['🎯 Disciplina', '🌑 Controle Emocional', '❄️ Serenidade'], reward: 'Bambu da Disciplina' },
      7:  { name: 'Equilibrado', ico: '⚖️', desc: 'Corpo e mente encontram o centro.', objectives: ['Equilibrar esforço e descanso', 'Moderação em tudo', 'Centro emocional'], missions: ['Dia equilibrado', 'Gerenciar frustração', 'Descanso consciente'], traits: ['🌑 Controle Emocional', '🛡️ Resistência', '🎯 Disciplina'], reward: 'Balança do Equilíbrio' },
      6:  { name: 'Guardião da Paz', ico: '🕊️', desc: 'Sua calma se torna presente para os outros.', objectives: ['Pacificar o ambiente', 'Responder, não reagir', 'Levar paz'], missions: ['Mediação de conflito', 'Resposta calma', 'Paz em crise'], traits: ['🗣️ Comunicação', '🌑 Controle Emocional', '👑 Liderança'], reward: 'Ramo da Paz' },
      5:  { name: 'Mestre Interior', ico: '🏔️', desc: 'O silêncio interno se torna força inabalável.', objectives: ['Cume da quietude', 'Observar pensamentos', 'Desapego saudável'], missions: ['Retiro de silêncio', 'Diário de mente', 'Soltar o controle'], traits: ['🌑 Controle Emocional', '🧠 Inteligência', '❄️ Serenidade'], reward: 'Bastão do Mestre Interior' },
      4:  { name: 'Caminhante', ico: '🥾', desc: 'A jornada em si já é a prática.', objectives: ['Apreciar o processo', 'Movimento consciente', 'Estar no agora'], missions: ['Caminhada consciente', 'Praticar o processo', 'Grátis de pressa'], traits: ['🛡️ Resistência', '🌑 Controle Emocional', '❤️ Vitalidade'], reward: 'Bordão do Caminhante' },
      3:  { name: 'Iluminado', ico: '🌟', desc: 'Sua presença ilumina sem esforço.', objectives: ['Iluminar o caminho', 'Servir com alegria', 'Compaixão ativa'], missions: ['Ato de compaixão', 'Ensinar calma', 'Presença luminosa'], traits: ['🌟 Compaixão', '🗣️ Comunicação', '🌑 Serenidade'], reward: 'Halo do Iluminado' },
      2:  { name: 'Sábio', ico: '🪷', desc: 'A sabedoria se apoia no não-fazer.', objectives: ['Saber quando não agir', 'Palavra certeira', 'Vazio fértil'], missions: ['Decisão de não-agir', 'Conselho sábio', 'Prática do vazio'], traits: ['🧠 Inteligência', '🌑 Controle Emocional', '🗣️ Comunicação'], reward: 'Lótus do Sábio' },
      1:  { name: 'Avatar', ico: '🌅', desc: 'Viver a paz é o seu próprio ensinamento.', objectives: ['Ser a aula viva', 'Transmitir calma', 'Unidade total'], missions: ['Semana de harmonia', 'Ensinar pelo exemplo', 'Paz absoluta'], traits: ['🌅 Unidade', '🌟 Luz', '🌑 Serenidade'], reward: 'Avatar do Caminho' },
      0:  { name: 'O Nirvana', ico: '☸️', desc: 'O fim do caminho é o começo do vazio luminoso.', objectives: ['Libertação do apego', 'Luz sem forma', 'Unidade com tudo'], missions: ['Ritual de libertação', 'Nirvana diário', 'Caminho sem fim'], traits: ['☸️ Total', '☀️ Pura', '∞ Sereno'], reward: 'Nirvana' },
    },
  },
  { name: 'Caçador', ico: '🏹', desc: 'Precisão e instinto', coreAttr: 'percepcao',
    sequences: {
      9:  { name: 'Rastreador', ico: '🐾', desc: 'Aprender a notar é o primeiro passo da caçada.', objectives: ['Notar detalhes', 'Treinar foco', 'Seguir indícios'], missions: ['Foco total por 25 min', 'Notar 5 detalhes', 'Seguir um hábito'], traits: ['👁️ Percepção', '🎯 Disciplina', '⚡ Agilidade'], reward: 'Pegada do Rastreador' },
      8:  { name: 'Observador', ico: '🦉', desc: 'Paciência de quem sabe esperar o movimento certo.', objectives: ['Observar o alvo', 'Esperar a hora', 'Leitura do ambiente'], missions: ['Observação paciente', 'Esperar a jogada', 'Leitura do dia'], traits: ['👁️ Percepção', '🧠 Inteligência', '🌑 Serenidade'], reward: 'Ouvido do Observador' },
      7:  { name: 'Atirador', ico: '🎯', desc: 'Precisão que transforma intenção em acerto.', objectives: ['Mira e foco', 'Um alvo por vez', 'Acabamento certeiro'], missions: ['Bloco de foco único', 'Concluir a missão', 'Acerto sem falha'], traits: ['👁️ Percepção', '🎯 Disciplina', '🛠️ Habilidade'], reward: 'Alvo do Atirador' },
      6:  { name: 'Emboscador', ico: '🌲', desc: 'Você escolhe o momento e o lugar do conflito.', objectives: ['Posicionar-se bem', 'Surpreender o caos', 'Vantagem própria'], missions: ['Jogada de surpresa', 'Posição de força', 'Antecipar motim'], traits: ['🧩 Estratégia', '👁️ Percepção', '⚡ Agilidade'], reward: 'Camo do Emboscador' },
      5:  { name: 'Caçador de Sombras', ico: '🌑', desc: 'Você enfrenta aquilo que espreita nos bastidores.', objectives: ['Enfrentar medos', 'Caçar distrações', 'Luz nas sombras'], missions: ['Enfrentar um medo', 'Eliminar uma distração', 'Clareza sombria'], traits: ['🔥 Determinação', '👁️ Percepção', '🌑 Controle Emocional'], reward: 'Dardo das Sombras' },
      4:  { name: 'Predador', ico: '🦅', desc: 'Instinto aguçado e execução implacável.', objectives: ['Ação instintiva', 'Movimentos econômicos', 'Decisão na hora'], missions: ['Decisão no momento', 'Dia de pouca fala', 'Presença dominante'], traits: ['⚡ Agilidade', '👁️ Percepção', '🔥 Determinação'], reward: 'Garra do Predador' },
      3:  { name: 'Sentinela', ico: '🗼', desc: 'Vigilância constante protege o que é importante.', objectives: ['Vigiar metas', 'Proteger a rotina', 'Alerta aos perigos'], missions: ['Semana de guarda', 'Cercar a meta', 'Alerta antecipado'], traits: ['👁️ Percepção', '🎯 Disciplina', '🛡️ Constância'], reward: 'Torre do Sentinela' },
      2:  { name: 'Lobo Solitário', ico: '🐺', desc: 'Autonomia total move em silêncio e firmeza.', objectives: ['Autossuficiência', 'Silêncio estratégico', 'Força independente'], missions: ['Projeto solo', 'Dia independente', 'Movimento solitário'], traits: ['🐺 Autonomia', '🔥 Determinação', '🧠 Inteligência'], reward: 'Pele do Lobo' },
      1:  { name: 'Caçador Implacável', ico: '🏹', desc: 'Não importa o obstáculo: o alvo cai.', objectives: ['Nunca soltar a caça', 'Resiliência total', 'Foco implacável'], missions: ['Perseguir meta longa', 'Vencer a caçada', 'Implacável'], traits: ['🔥 Determinação', '👁️ Percepção', '🎯 Disciplina'], reward: 'Arco Implacável' },
      0:  { name: 'O Instinto', ico: '🦁', desc: 'Corpo e mente reagem como se fossem a própria natureza.', objectives: ['Ser o instinto', 'Caçar o impossível', 'Lenda do rastro'], missions: ['Caçada perfeita', 'Cume do instinto', 'Rastro eterno'], traits: ['🦁 Total', '👁️ Tudo', '🔥 Puro'], reward: 'Instinto Supremo' },
    },
  },
  { name: 'Arquiteto', ico: '🏗️', desc: 'Constroi o futuro', coreAttr: 'inteligencia',
    sequences: {
      9:  { name: 'Aprendiz dos Planos', ico: '📐', desc: 'Todo futuro começa num esboço simples.', objectives: ['Esboçar ideias', 'Estruturar o dia', 'Aprender o básico'], missions: ['Esboço de ideia', 'Plano do dia por escrito', 'Ferramenta nova'], traits: ['🎨 Criatividade', '🧠 Inteligência', '🛠️ Habilidade'], reward: 'Esquadro do Aprendiz' },
      8:  { name: 'Desenhista', ico: '✏️', desc: 'Você desenha os contornos do que vai existir.', objectives: ['Projetar pequeno', 'Detalhar planos', 'Visualizar futuro'], missions: ['Projeto de um dia', 'Visualizar meta', 'Desenho do caminho'], traits: ['🎨 Criatividade', '🧠 Inteligência', '🗣️ Comunicação'], reward: 'Mina do Desenhista' },
      7:  { name: 'Construtor', ico: '🔨', desc: 'Ideias agora ganham estrutura e forma.', objectives: ['Construir algo real', 'Etapas firmes', 'Executar o projeto'], missions: ['Construir protótipo', 'Etapa por etapa', 'Obra do dia'], traits: ['🛠️ Habilidade', '🎯 Disciplina', '🎨 Criatividade'], reward: 'Martelo do Construtor' },
      6:  { name: 'Engenheiro', ico: '⚙️', desc: 'Sistemas complexos operam com precisão.', objectives: ['Otimizar sistemas', 'Resolver falhas', 'Eficiência técnica'], missions: ['Otimizar um processo', 'Corrigir uma falha', 'Sistema eficiente'], traits: ['🧠 Inteligência', '🛠️ Habilidade', '🧩 Estratégia'], reward: 'Engrenagem do Engenheiro' },
      5:  { name: 'Visionário', ico: '🔭', desc: 'Você vê o que ainda não existe com clareza.', objectives: ['Imaginar o futuro', 'Inovação ousada', 'Traduzir visão'], missions: ['Visão de futuro escrita', 'Ideia ousada', 'Comunicar visão'], traits: ['🎨 Criatividade', '👑 Liderança', '🧠 Inteligência'], reward: 'Lente do Visionário' },
      4:  { name: 'Inovador', ico: '💡', desc: 'Soluções novas surgem onde outros veem bloqueio.', objectives: ['Soluções criativas', 'Quebrar padrões', 'Prototipar rápido'], missions: ['Inovação a um problema', 'Prototipar algo', 'Quebrar bloqueio'], traits: ['💡 Criatividade', '🧠 Inteligência', '🛠️ Habilidade'], reward: 'Faísca do Inovador' },
      3:  { name: 'Mestre Obra', ico: '🏛️', desc: 'Seu trabalho deixa obras que duram.', objectives: ['Obra duradoura', 'Padrão elevado', 'Projeto marcante'], missions: ['Obra de excelência', 'Padrão de qualidade', 'Projeto de pés'], traits: ['🛠️ Habilidade', '👑 Liderança', '🎨 Criatividade'], reward: 'Coluna da Obra' },
      2:  { name: 'Criador de Mundos', ico: '🌍', desc: 'Você molda ambientes inteiros com suas mãos.', objectives: ['Moldar ambientes', 'Sistemas vivos', 'Impacto coletivo'], missions: ['Ambiente novo', 'Sistema vital', 'Impacto em grupo'], traits: ['🌍 Criatividade', '👑 Liderança', '🧠 Inteligência'], reward: 'Atlas de Mundos' },
      1:  { name: 'Gênio Arquitetônico', ico: '📏', desc: 'Projetos entram para a história da forma.', objectives: ['Beleza e função', 'Legado arquitetônico', 'Excelência sem fim'], missions: ['Obra histórica', 'Design atemporal', 'Perfeição estrutural'], traits: ['📏 Precisão', '🎨 Criatividade', '👑 Liderança'], reward: 'Planta do Gênio' },
      0:  { name: 'O Criador', ico: '🌌', desc: 'Não constrói o futuro: você é o futuro.', objectives: ['Criar do nada', 'Universos de ideias', 'Caminho criador'], missions: ['Criação eterna', 'Universo próprio', 'Sinal do criador'], traits: ['🌌 Total', '🎨 Puro', '👑 Lenda'], reward: 'Criação' },
    },
  },
  { name: 'Alquimista', ico: '⚗️', desc: 'Transforma o real', coreAttr: 'agilidade',
    sequences: {
      9:  { name: 'Iniciado', ico: '🌱', desc: 'Toda transformação começa com matéria-prima.', objectives: ['Reconhecer a matéria', 'Praticar o básico', 'Paciente alquimia'], missions: ['Praticar habilidade base', 'Preparar terra', 'Rito inicial'], traits: ['🛠️ Habilidade', '🎯 Disciplina', '🧠 Inteligência'], reward: 'Frasco do Iniciado' },
      8:  { name: 'Assistente', ico: '🥼', desc: 'Você aprende o método por trás de cada mudança.', objectives: ['Domar métodos', 'Medir com precisão', 'Registrar resultados'], missions: ['Método registrado', 'Medir um progresso', 'Experimento controlado'], traits: ['🛠️ Habilidade', '🧠 Inteligência', '🎯 Disciplina'], reward: 'Luva do Assistente' },
      7:  { name: 'Misturador', ico: '🧪', desc: 'Combinações nunca vistas começam a dar certo.', objectives: ['Combinar saberes', 'Experimentos criativos', 'Aceitar falhas'], missions: ['Mistura de ideias', 'Experimento ousado', 'Aprender com falha'], traits: ['🎨 Criatividade', '🛠️ Habilidade', '🧠 Inteligência'], reward: 'Pipeta Alquímica' },
      6:  { name: 'Transmutador', ico: '⚗️', desc: 'Você converte esforço em outra forma de valor.', objectives: ['Transformar hábitos', 'Convertar energia', 'Mudar o cotidiano'], missions: ['Transmutar um hábito', 'Converter rotina', 'Trocas de energia'], traits: ['🛠️ Habilidade', '🔥 Determinação', '🎨 Criatividade'], reward: 'Símbolo da Transmutação' },
      5:  { name: 'Criador de Elixires', ico: '🧴', desc: 'Você cria remédios para o corpo e a mente.', objectives: ['Elixires de rotina', 'Curar hábitos ruins', 'Receitas próprias'], missions: ['Elixir de manhã', 'Curar um vício', 'Receita pessoal'], traits: ['🛠️ Habilidade', '❤️ Vitalidade', '🎨 Criatividade'], reward: 'Elixir Dourado' },
      4:  { name: 'Químico Sagrado', ico: '🔬', desc: 'Ciência e intuição se fundem no seu trabalho.', objectives: ['Ciência refinada', 'Intuição aplicada', 'Resultados puros'], missions: ['Experimentação avançada', 'Intuição de laboratório', 'Resultado puro'], traits: ['🧠 Inteligência', '🛠️ Habilidade', '👁️ Percepção'], reward: 'Butano Sagrado' },
      3:  { name: 'Mestre Alquimista', ico: '⚗️', desc: 'A arte de transformar atinge status de mestria.', objectives: ['Mestria de métodos', 'Ensinar a arte', 'Grandes obras'], missions: ['Ensinar a alquimia', 'Grande transmutação', 'Mestria comprovada'], traits: ['👑 Liderança', '🛠️ Habilidade', '🧠 Inteligência'], reward: 'Frío do Mestre' },
      2:  { name: 'Portador da Pedra', ico: '💠', desc: 'Você carrega o segredo da transformação total.', objectives: ['Segredo do real', 'Transmutar o difícil', 'Poder com propósito'], missions: ['Transmutar o impossível', 'Pedra do caminho', 'Poder orientado'], traits: ['💠 Habilidade', '🌑 Controle Emocional', '🧠 Inteligência'], reward: 'Pedra Filosofal Menor' },
      1:  { name: 'Grande Transmutador', ico: '🌗', desc: 'Quase nada resiste à sua habilidade.', objectives: ['Transmutar identidade', 'Moldar o real', 'Arte suprema'], missions: ['Transmutar um padrão', 'Moldar o rumo', 'Obra alquímica'], traits: ['🌗 Habilidade', '🎨 Criatividade', '👑 Liderança'], reward: 'Água Real' },
      0:  { name: 'O Filosofal', ico: '☀️', desc: 'A transformação total já é quem você é.', objectives: ['Transformar tudo', 'Ensinar o real', 'Ser o elixir'], missions: ['Transmutação eterna', 'Caminho alquímico', 'Ser a mudança'], traits: ['☀️ Total', '💠 Suprema', '⚗️ Eterno'], reward: 'A Pedra Filosofal' },
    },
  },
  { name: 'Guardião', ico: '🛡️', desc: 'Constância e escudo', coreAttr: 'resistencia',
    sequences: {
      9:  { name: 'Escudeiro', ico: '🛡️', desc: 'Erguer o escudo é o primeiro ato de coragem.', objectives: ['Proteger o básico', 'Constância simples', 'Aprender a segurar'], missions: ['Proteger uma rotina', 'Escudo do dia', 'Ato de constância'], traits: ['🛡️ Constância', '🎯 Disciplina', '🛡️ Resistência'], reward: 'Escudo do Escudeiro' },
      8:  { name: 'Protetor', ico: '🪖', desc: 'Você começa a guardar metas e limites.', objectives: ['Cercar metas', 'Defender limites', 'Vigília simples'], missions: ['Cercar uma meta', 'Defender um limite', 'Semana de guarda'], traits: ['🛡️ Constância', '🛡️ Resistência', '🎯 Disciplina'], reward: 'Elmo do Protetor' },
      7:  { name: 'Muralha', ico: '🧱', desc: 'Nada atravessa sua constância.', objectives: ['Impenetrabilidade', 'Resistir à pressão', 'Firmeza total'], missions: ['Dia de muralha', 'Resistir a shake', 'Firmeza mental'], traits: ['🛡️ Resistência', '🌑 Controle Emocional', '🛡️ Constância'], reward: 'Tijolo da Muralha' },
      6:  { name: 'Baluarte', ico: '🏰', desc: 'Você sustenta os outros sob seu escudo.', objectives: ['Apoiar aliados', 'Sustentar equipes', 'Presença que segura'], missions: ['Apoiar um amigo', 'Sustentar projeto', 'Presença firme'], traits: ['👑 Liderança', '🛡️ Constância', '🗣️ Comunicação'], reward: 'Torre do Baluarte' },
      5:  { name: 'Sentinela', ico: '🗼', desc: 'Vigilância constante protege o caminho inteiro.', objectives: ['Vigiar o progresso', 'Alerta preventivo', 'Guarda dos sonhos'], missions: ['Vigília de metas', 'Prevenir queda', 'Rondar a rotina'], traits: ['👁️ Percepção', '🛡️ Constância', '🛡️ Resistência'], reward: 'Faro da Sentinela' },
      4:  { name: 'Defensor', ico: '⚔️', desc: 'Você defende princípios e a própria jornada.', objectives: ['Defender valores', 'Frente dos ataques', 'Honra inabalável'], missions: ['Defender um valor', 'Enfrentar a crise', 'Honrar o escudo'], traits: ['🛡️ Constância', '🔥 Determinação', '🌑 Controle Emocional'], reward: 'Espada do Defensor' },
      3:  { name: 'Inquebrável', ico: '💎', desc: 'Sua essência não cede a tempestade.', objectives: ['Resistência extrema', 'Coração firme', 'Pilar de força'], missions: ['Resistir a maré', 'Dia de inquebrantável', 'Núcleo firme'], traits: ['💎 Constância', '🛡️ Resistência', '🔥 Determinação'], reward: 'Diamante Inquebrável' },
      2:  { name: 'Coluna', ico: '🏛️', desc: 'O peso do grupo pode descansar sobre você.', objectives: ['Sustentar coletivo', 'Base de estruturas', 'Liderar a guarda'], missions: ['Coluna de grupo', 'Sustentar estrutura', 'Liderar a defesa'], traits: ['👑 Liderança', '🛡️ Constância', '🛡️ Resistência'], reward: 'Coluna de Pedra' },
      1:  { name: 'Aegis', ico: '🛡️', desc: 'Uma proteção quase mítica envolve o caminho.', objectives: ['Mito da proteção', 'Escudo lendário', 'Guarda absoluta'], missions: ['Aegis total', 'Proteção lendária', 'Caminho resguardado'], traits: ['🛡️ Constância', '👑 Liderança', '💎 Firmeza'], reward: 'Aegis' },
      0:  { name: 'O Eterno', ico: '♾️', desc: 'Você é a constância que nunca termina.', objectives: ['Eternidade de constância', 'Guardião do caminho', 'Legado de proteção'], missions: ['Eternidade', 'Guardar o caminho', 'Legado eterno'], traits: ['♾️ Total', '🛡️ Suprema', '🏛️ Eterno'], reward: 'Eternidade' },
    },
  },
];

export const CLASS_MAP = Object.fromEntries(CLASSES.map(c => [c.name, c]));

export const CLS_CORE = Object.fromEntries(CLASSES.map(c => [c.name, c.coreAttr]));

export const AVATARS = ['🌙','🔥','⚡','🗡️','🐉','👑','🦊','🌟','⚙️','🌊'];

// ---------- MAPA DE ATRIBUTOS ANTIGOS → NOVOS (migração) ----------
const ATTR_MIGRATE = {
  forca: 'forca', inteligencia: 'inteligencia', agilidade: 'agilidade',
  percepcao: 'percepcao', resistencia: 'resistencia',
  estrategia: 'inteligencia', criatividade: 'inteligencia', habilidade: 'agilidade',
  emocional: 'resistencia', vitalidade: 'resistencia', disciplina: 'resistencia',
  comunicacao: 'percepcao', determinacao: 'forca', lideranca: 'forca', gestao: 'inteligencia',
};

// ---------- MEDIDA (opcional, para exibição) ----------
export const MEASURE = {
  tempo: { label: 'Tempo', units: { minutos: { label: 'minutos', sym: '⏱' }, horas: { label: 'horas', sym: '⏳' } } },
  quantidade: { label: 'Quantidade', units: { repeticoes: { label: 'repetições', sym: '🔁' }, paginas: { label: 'páginas', sym: '📃' }, km: { label: 'km', sym: '🏃' }, kg: { label: 'kg', sym: '🏋️' }, vezes: { label: 'vezes', sym: '🔂' }, items: { label: 'unidades', sym: '📦' } } },
};
export function measureLabel({ type, value, unit }) {
  if (!type || !MEASURE[type] || !MEASURE[type].units[unit]) return '';
  return `${MEASURE[type].units[unit].sym} ${value} ${MEASURE[type].units[unit].label}`;
}

// ---------- UTILIDADES ----------
export function totalXpForLevel(level) {
  let t = 0;
  for (let i = 1; i < level; i++) t += xpToNext(i);
  return t;
}

export function SEQUENCE_BY_LEVEL(level) { return currentSeqNum(level); }

export function unlockedSequences(level) {
  const active = currentSeqNum(level);
  const out = [];
  for (let s = 9; s >= active; s--) out.push(s);
  return out;
}

export function currentSequence(player) {
  const cls = CLASS_MAP[player.cls];
  if (!cls) return null;
  const seq = currentSeqNum(player.level);
  return { num: seq, def: cls.sequences[seq], cls };
}

// ---------- ESTADO PADRÃO ----------
function freshAttr() {
  const o = {};
  for (const k of ATTR_ORDER) o[k] = { lv: 1, xp: 0 };
  return o;
}

function freshPlayer() {
  return {
    name: '', cls: '', avatar: '🌙',
    level: 1, xp: 0,
    attrs: freshAttr(),
    seqUnlocked: [9],
    seqProgress: {},
    items: {},                // { id: qty }
    achievements: {},         // { id: timestamp }
    title: null,              // título selecionado
    coins: 0,                 // moedas atuais
    coinTotal: 0,             // moedas acumuladas (stats)
    xpTotal: 0,               // XP acumulado (stats)
    missionsDone: 0,
    attrDone: Object.fromEntries(ATTR_ORDER.map(k => [k, 0])), // missões por atributo
    rewardsClaimed: [],
    createdAt: Date.now(),
  };
}

function freshState() {
  return {
    version: 3,
    player: freshPlayer(),
    missions: [],
    history: [],
    days: {},
    seed: 0,
  };
}

// ---------- MIGRAÇÃO / NORMALIZAÇÃO ----------
function normalize(raw) {
  const fresh = freshState();
  const s = raw && typeof raw === 'object' ? raw : {};
  const p = s.player && typeof s.player === 'object' ? s.player : {};

  // --- atributos: suporta formato antigo (flat) e novo ({lv,xp}) ---
  const attrs = freshAttr();
  const oldAttrs = p.attrs || {};
  for (const k of ATTR_ORDER) {
    const v = oldAttrs[k];
    if (v == null) { attrs[k] = freshAttr()[k]; continue; }
    if (typeof v === 'object') attrs[k] = { lv: +v.lv || 1, xp: +v.xp || 0 };
    else attrs[k] = { lv: +v || 1, xp: 0 };
  }

  const player = {
    ...freshPlayer(),
    name: p.name || '', cls: p.cls || '', avatar: p.avatar || '🌙',
    level: Math.max(1, +p.level || 1),
    xp: Math.max(0, +p.xp || 0),
    attrs,
    seqUnlocked: Array.isArray(p.seqUnlocked) && p.seqUnlocked.length ? p.seqUnlocked : [9],
    seqProgress: p.seqProgress || {},
    items: p.items || {},
    achievements: p.achievements || {},
    title: p.title != null ? p.title : null,
    coins: Math.max(0, +p.coins || 0),
    coinTotal: Math.max(0, +p.coinTotal || Math.max(0, +p.coins || 0)),
    xpTotal: Math.max(0, +p.xpTotal || 0),
    missionsDone: Math.max(0, +p.missionsDone || 0),
    attrDone: Object.assign(Object.fromEntries(ATTR_ORDER.map(k => [k, 0])), p.attrDone || {}),
    rewardsClaimed: Array.isArray(p.rewardsClaimed) ? p.rewardsClaimed : [],
    createdAt: p.createdAt || Date.now(),
  };

  // migra itens antigos (array de strings) para mapa
  if (Array.isArray(p.items) && p.items.length) {
    player.items = {};
    for (const it of p.items) {
      if (typeof it === 'string') player.items[it] = (player.items[it] || 0) + 1;
    }
  }

  // --- missões ---
  const missions = Array.isArray(s.missions) ? s.missions.map(m => {
    const attr = ATTR_MIGRATE[m.attr] || m.attr || 'forca';
    const freq = m.frequency === 'unica' ? 'especial' : (m.frequency || 'diaria');
    let measure = m.measure || null;
    if (!measure || !measure.type || !measure.value) {
      // migração: missões antigas sem medida ganham uma medida padrão de quantidade 1
      measure = { type: 'quantidade', value: 1, unit: 'repeticoes' };
    }
    const xp = calcMissionXp(measure);
    return {
      id: m.id,
      name: m.name || 'Missão',
      desc: m.desc || '',
      category: m.category || 'personalizada',
      frequency: freq,
      attr,
      measure,
      xp,
      attrXp: Math.round(xp * 0.05),
      done: !!m.done,
      doneDate: m.doneDate || null,
    };
  }).filter(m => m && m.id) : [];

  return {
    version: 3,
    player,
    missions,
    history: Array.isArray(s.history) ? s.history : [],
    days: s.days || {},
    seed: +s.seed || 0,
  };
}

// ---------- NÚCLEO ----------
export class Game {
  constructor() {
    this.state = this.load();
    this.lastDay = null;
  }

  load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const s = normalize(JSON.parse(raw));
        s.player.seqUnlocked = unlockedSequences(s.player.level);
        return s;
      }
    } catch (e) { console.error(e); }
    return freshState();
  }

  save() {
    try { localStorage.setItem(KEY, JSON.stringify(this.state)); } catch (e) { console.error(e); }
  }

  // ----- títulos -----
  unlockedTitles() {
    return TITLES.filter(t => t.unlock(this.state));
  }
  title() {
    const s = this.state;
    if (s.player.title) {
      const t = TITLES.find(x => x.id === s.player.title);
      if (t && t.unlock(s)) return t.name;
    }
    // título automático por nível
    const lv = s.player.level;
    if (lv >= 90) return 'O Louco 🌙';
    if (lv >= 70) return 'Lenda Viva';
    if (lv >= 50) return 'Aventureiro Ancião';
    if (lv >= 35) return 'Mestre';
    if (lv >= 22) return 'Cavaleiro';
    if (lv >= 12) return 'Caminhante';
    if (lv >= 5) return 'Aspirante';
    return 'Aprendiz';
  }

  // ----- XP -----
  playerXpToNext() { return xpToNext(this.state.player.level); }
  playerXpInLevel() {
    const l = this.state.player.level;
    let t = 0;
    for (let i = 1; i < l; i++) t += xpToNext(i);
    return Math.max(0, this.state.player.xp - t);
  }
  playerXpPct() {
    const cur = this.playerXpInLevel();
    return Math.round((cur / this.playerXpToNext()) * 100);
  }

  // ----- atributos -----
  attrLv(key) { return attrLv(this.state, key); }
  attrXpInLevel(key) {
    const a = this.state.player.attrs[key] || { lv: 1, xp: 0 };
    return Math.max(0, a.xp);
  }
  attrXpNeeded(key) {
    const a = this.state.player.attrs[key] || { lv: 1, xp: 0 };
    return attrXpToNext(a.lv);
  }
  attrPct(key) {
    const a = this.state.player.attrs[key] || { lv: 1, xp: 0 };
    return Math.round((a.xp / attrXpToNext(a.lv)) * 100);
  }
  gainAttrXp(key, amount) {
    const p = this.state.player;
    const a = p.attrs[key] || { lv: 1, xp: 0 };
    a.xp += amount;
    let leveled = false;
    let guard = 0;
    while (a.xp >= attrXpToNext(a.lv) && guard++ < 100) {
      a.xp -= attrXpToNext(a.lv);
      a.lv += 1;
      leveled = true;
    }
    p.attrs[key] = a;
    return { lv: a.lv, leveled };
  }

  // ----- criação -----
  createPlayer(name, cls, avatar) {
    const s = this.state;
    s.player = freshPlayer();
    s.player.name = name;
    s.player.cls = cls;
    s.player.avatar = avatar;
    s.player.seqUnlocked = [9];
    this.save();
  }

  // ----- recompensa de missão (XP por medida + bônus de itens) -----
  missionXp(m) {
    const base = calcMissionXp(m.measure);
    let bonus = 0;
    for (const [id, qty] of Object.entries(this.state.player.items)) {
      const item = ITEMS[id];
      if (!item || !item.effect) continue;
      if (item.effect.attr && item.effect.attr !== m.attr) continue;
      bonus += item.effect.pct * qty;
    }
    return Math.round(base * (1 + bonus / 100));
  }
  // XP de atributo concedido pela missão (5% do XP da missão)
  missionAttrXp(m) {
    return Math.round(calcMissionXp(m.measure) * 0.05);
  }

  // ----- missões -----
  addMission(m) {
    const s = this.state;
    const xp = calcMissionXp(m.measure);
    s.missions.push({
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
      name: m.name,
      desc: m.desc || '',
      category: m.category || 'personalizada',
      frequency: m.frequency || 'diaria',
      attr: m.attr || 'forca',
      measure: m.measure || null,
      xp,
      attrXp: Math.round(xp * 0.05),
      done: false,
      doneDate: null,
    });
    this.save();
  }

  updateMission(id, m) {
    const mm = this.state.missions.find(x => x.id === id);
    if (!mm) return;
    const xp = calcMissionXp(m.measure);
    mm.name = m.name;
    mm.desc = m.desc || '';
    mm.category = m.category;
    mm.frequency = m.frequency;
    mm.attr = m.attr;
    mm.measure = m.measure || null;
    mm.xp = xp;
    mm.attrXp = Math.round(xp * 0.05);
    this.save();
  }

  removeMission(id) {
    this.state.missions = this.state.missions.filter(x => x.id !== id);
    this.save();
  }

  // ----- conclusão -----
  completeMission(id) {
    const s = this.state;
    const mm = s.missions.find(x => x.id === id);
    if (!mm || mm.done) return null;
    const events = [];
    const titlesBefore = new Set(this.unlockedTitles().map(t => t.id));
    const xp = this.missionXp(mm);
    const attrXp = this.missionAttrXp(mm);

    mm.xp = xp; mm.attrXp = attrXp;
    mm.done = true; mm.doneDate = Date.now();

    // XP
    s.player.xp += xp;
    s.player.xpTotal += xp;
    s.player.missionsDone += 1;
    s.player.attrDone[mm.attr] = (s.player.attrDone[mm.attr] || 0) + 1;
    events.push({ type: 'xp', amount: xp, name: mm.name });

    // atributo
    const gain = this.gainAttrXp(mm.attr, attrXp);
    events.push({ type: 'attr', attr: mm.attr, amount: attrXp, newLv: gain.lv, leveled: gain.leveled });

    // progresso da sequência ativa
    const actSeq = currentSeqNum(s.player.level);
    const sp = s.player.seqProgress[actSeq] || { quests: 0, xp: 0 };
    sp.quests += 1; sp.xp += xp;
    s.player.seqProgress[actSeq] = sp;

    // histórico e dias
    const today = this.dayKey();
    s.history.push({ name: mm.name, xp, attrs: { [mm.attr]: attrXp }, cat: mm.category, date: Date.now(), day: today });
    const d = s.days[today] || { completed: 0, xp: 0, coins: 0 };
    d.completed += 1; d.xp += xp;
    s.days[today] = d;

    // subida de nível: XP excedente nunca é perdido; uma única recompensa de XP
    // pode subir vários níveis. A cada nível alcançado, moedas são concedidas.
    while (s.player.xp >= totalXpForLevel(s.player.level + 1)) {
      s.player.level += 1;
      const coins = levelCoins(s.player.level);
      this.addCoins(coins, events);
      events.push({ type: 'level', level: s.player.level, coins });
    }

    // sequência
    const seq = currentSeqNum(s.player.level);
    if (!s.player.seqUnlocked.includes(seq)) {
      s.player.seqUnlocked.push(seq);
      const cur = currentSequence(s.player);
      events.push({ type: 'sequence', num: seq, name: cur ? cur.def.name : '' });
    }

    // conquistas
    this.checkAchievements(events);

    // títulos desbloqueados como consequência desta progressão
    for (const t of this.unlockedTitles()) {
      if (!titlesBefore.has(t.id)) events.push({ type: 'titulo', id: t.id, name: t.name });
    }

    this.save();
    return events;
  }

  addCoins(n, events) {
    const s = this.state;
    s.player.coins += n;
    s.player.coinTotal += n;
    if (events) events.push({ type: 'coins', amount: n });
    return n;
  }

  grantItem(id, events) {
    const s = this.state;
    s.player.items[id] = (s.player.items[id] || 0) + 1;
    const item = ITEMS[id];
    if (events) events.push({ type: 'item', id, ico: item ? item.ico : '🎒', name: item ? item.name : id });
  }

  checkAchievements(events) {
    const s = this.state;
    for (const a of ACHIEVEMENTS) {
      if (s.player.achievements[a.id]) continue;
      if (a.check(s)) {
        s.player.achievements[a.id] = Date.now();
        if (a.coins) this.addCoins(a.coins, events);
        events.push({ type: 'achievement', id: a.id, ico: a.ico, name: a.name, coins: a.coins || 0 });
      }
    }
  }

  // ----- listas -----
  pendingMissions() { return this.state.missions.filter(m => !m.done); }
  doneMissions() { return this.state.missions.filter(m => m.done); }
  featured() {
    const p = this.pendingMissions();
    if (!p.length) return null;
    const i = this.state.seed % p.length;
    return p[i];
  }

  dayKey(d = new Date()) {
    const y = d.getFullYear(), m = String(d.getMonth() + 1).padStart(2, '0'), day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  // ----- reset diário -----
  checkDaily() {
    const now = new Date();
    const key = this.dayKey(now);
    const dow = now.getDay();
    if (this.lastDay === key) return false;
    this.lastDay = key;
    let changed = false;
    for (const m of this.state.missions) {
      if (!m.done) continue;
      if (m.frequency === 'diaria') { m.done = false; m.doneDate = null; changed = true; }
      else if (m.frequency === 'semanal' && dow === 1) { m.done = false; m.doneDate = null; changed = true; }
    }
    if (changed) this.save();
    return changed;
  }

  resetAll() {
    this.state = freshState();
    this.lastDay = null;
    try { localStorage.removeItem('caminhoLouco_save_v1'); localStorage.removeItem('caminhoLouco_save_v2'); } catch {}
    this.save();
  }

  // ----- backup -----
  exportData() {
    return JSON.stringify(this.state, null, 2);
  }
  importData(json) {
    const obj = JSON.parse(json);
    this.state = normalize(obj);
    this.state.player.seqUnlocked = unlockedSequences(this.state.player.level);
    this.lastDay = null;
    this.save();
  }
}

// singleton compartilhado
export const game = new Game();