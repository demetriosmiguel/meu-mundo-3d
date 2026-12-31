// 3DEMIX — Core Application Engine (v2.30.0)
const STORAGE_KEY = 'meu_mundo_3d_state_v2';
const IMAGES_STORAGE_KEY = 'meu_mundo_3d_images_v2';
const APP_VERSION = 'v2.38.1';
const PUBLIC_VITRINE_URL = 'https://3demix.com.br';
const DEFAULT_INSTAGRAM_HANDLE = 'Instagram em manutenção';
const DEFAULT_GOOGLE_REVIEW_URL = 'https://g.page/r/Ccx8fhjrCX_wEBM/review';

const VERSION_HISTORY = [
  {
    version: 'v2.38.1',
    date: '31/12/2026',
    title: 'Correção do importador CSV do Google Contatos (multilinha, ::: e operadora)',
    current: true,
    changes: [
      'Corrigida a leitura de arquivos contacts.csv do Google Contatos (endereços com várias linhas, colunas Phone - Value vs Label, múltiplos telefones separados por ::: e limpeza de código de operadora).'
    ]
  },
  {
    version: 'v2.38.0',
    date: '31/12/2026',
    title: 'Agenda de Divulgação separada de Meus Clientes (importação .vcf/.csv + saída automática)',
    changes: [
      'Nova sub-aba 📇 Agenda de Divulgação dentro de 👥 Clientes, separada de Meus Clientes.',
      'Importador de agenda do celular (.vcf e .csv) que pula automaticamente quem já é cliente e duplicados.',
      'Saída automática da Agenda assim que o contato virar cliente (por pedido, Vitrine ou cadastro manual), além de controle de 🆕 Novo / ✅ Já divulgado / 🚫 Não enviar e botão "15 novos" na Campanha.'
    ]
  },
  {
    version: 'v2.37.1',
    date: '31/12/2026',
    title: 'Instagram em manutenção em todo o site e impressos',
    changes: [
      'Rodapé da Vitrine (3demix.com.br), Campanhas (WhatsApp/Arte/E-mail), Cartão de Cuidados, Cupons 80mm e Crachá passaram a exibir "Instagram em manutenção" sem links quebrados.'
    ]
  },
  {
    version: 'v2.37.0',
    date: '31/12/2026',
    title: 'Nova Aba 👥 Clientes + Correção das Fotos na Arte Promocional',
    changes: [
      'Clientes saiu de dentro da Produção e ganhou aba própria 👥 Clientes no menu lateral com 4 indicadores (Total, WhatsApp, E-mail e VIP 2+ pedidos), busca, filtros rápidos, exportação CSV, histórico de compras com total gasto e botão + Pedido já preenchido.',
      'Ao importar pedidos da Vitrine 3demix.com.br, o e-mail do cliente também é salvo automaticamente no cadastro.',
      'Corrigido o carregamento das fotos dos produtos do Firebase Storage na Arte Promocional do WhatsApp (fallback CORS + ícone 3DEMIX).'
    ]
  },
  {
    version: 'v2.36.0',
    date: '31/12/2026',
    title: 'Divulgação & Promoções Profissionais (WhatsApp c/ Arte + E-mail HTML)',
    changes: [
      'Novo botão "📣 Divulgar & Promoções" na aba Clientes com 4 modelos prontos, seleção de até 3 produtos do catálogo e prévia em tempo real.',
      'No WhatsApp (via Robô), gera automaticamente uma Arte Promocional 3DEMIX com logo, fotos dos produtos, preço PIX e barra de assinatura (3demix.com.br, @3demix.bh e WhatsApp), além de texto com assinatura oficial e limite seguro de 25 por lote.',
      'No E-mail, gera template HTML profissional com logo, cards dos produtos, botão para a loja e assinatura completa para copiar e colar direto no Gmail/Outlook, além de campo de E-mail no cadastro de Clientes.'
    ]
  },
  {
    version: 'v2.35.0',
    date: '28/12/2026',
    title: 'Mensagens do Robô organizadas em resumo diário + @menções + sem duplicidade',
    changes: [
      'Tarefas atrasadas e tarefas de hoje agora vão em 1 único resumo organizado no grupo (e 1 única mensagem no privado de cada colaborador com as tarefas dele), em vez de vários balões separados.',
      'Ao mover ou concluir um pedido na Produção (Kanban), não envia mais aviso duplicado da tarefa automática vinculada.',
      'Mensagens do grupo 3DEMIX com linha de respiro e marcação @ real nos responsáveis.'
    ]
  },
  {
    version: 'v2.34.1',
    date: '23/12/2026',
    title: 'Baixar ativador Windows direto do Painel (sem precisar do robô)',
    changes: [
      'Botão "⬇️ Baixar ativador Windows" direto na Calculadora e nas Configurações para ativar o abrir 3D no PC de casa sem precisar instalar o robô.'
    ]
  },
  {
    version: 'v2.34.0',
    date: '23/12/2026',
    title: 'Abrir arquivo .3mf/.gcode da pasta do PC direto no Bambu Studio',
    changes: [
      'Calculadora agora tem o campo "Caminho do arquivo no PC" (preenchido automaticamente com sua pasta padrão + categoria ao importar um .3mf/.gcode).',
      'Botão 📂 nos cards do Catálogo e da Produção (Kanban) para abrir o arquivo direto no Bambu Studio (via protocolo 3demix-open://).',
      'Configurações permite ajustar a pasta padrão dos arquivos 3D no seu computador.'
    ]
  },
  {
    version: 'v2.33.1',
    date: '23/12/2026',
    title: 'Chave PIX contato@3demix.com.br padrão + QR Code com a marca 3DEMIX',
    changes: [
      'Chave PIX padrão configurada para contato@3demix.com.br no Painel e na Vitrine.',
      'QR Code PIX agora vem com a identidade 3DEMIX: módulos em azul-marinho (#050B3A), ícone 3DEMIX centralizado (correção de erro nível H) e cartão oficial azul/ciano.'
    ]
  },
  {
    version: 'v2.33.0',
    date: '23/12/2026',
    title: 'PIX Copia e Cola + QR Code com valor exato na Vitrine',
    changes: [
      'Configurações do Painel agora têm campos para Chave PIX, Nome do Recebedor e Cidade (sincronizados com a vitrine 3demix.com.br).',
      'Ao finalizar um pedido no PIX, a Vitrine gera o código PIX Copia e Cola padrão Banco Central (BR Code) já com o valor exato e exibe o QR Code na tela.',
      'O QR Code e o Copia e Cola também ficam disponíveis em Meus Pedidos enquanto o pagamento estiver pendente.'
    ]
  },
  {
    version: 'v2.32.2',
    date: '22/12/2026',
    title: 'Correção da categoria automática (arquivos com "A1" / "Bambu")',
    changes: [
      'Removido "A1" e "Bambu" da regra de Ferramentas para não puxar peças de Cozinha, Casa e Banheiro que levam o nome da impressora no arquivo.',
      'Adicionadas palavras-chave de Cozinha (ovos, claras, despensa), Banheiro (barbear, pasta de dente, desentupidor, ralo) e Brinquedos (avião, planador, lançador).'
    ]
  },
  {
    version: 'v2.32.1',
    date: '22/12/2026',
    title: 'Seletor de Categoria direto na Calculadora',
    changes: [
      'Ao carregar um arquivo (.3mf/.gcode) ou editar uma peça na Calculadora, o campo "Categoria (Painel e Vitrine)" já mostra a categoria detectada automaticamente e permite corrigir antes de salvar.'
    ]
  },
  {
    version: 'v2.32.0',
    date: '22/12/2026',
    title: 'Categorias iguais às pastas de arquivos (Painel + Vitrine)',
    changes: [
      'Painel e Vitrine 3demix.com.br agora usam exatamente as mesmas 9 categorias das suas pastas: Banheiro, Brinquedos, Casa e organização, Cozinha, Decoração e plantas, Escritório, Ferramentas, Games e Música e hobbies.',
      'Na Vitrine, a seleção padrão continua em "Todos" para o cliente ver todo o catálogo logo ao abrir.'
    ]
  },
  {
    version: 'v2.31.0',
    date: '22/12/2026',
    title: 'Catálogo & Vendas separados por Categoria (igual à Vitrine)',
    changes: [
      'Meu Catálogo agora mostra os produtos agrupados por categoria (🎮 Gamer, 🏠 Casa, 💻 Tech, 🛠️ Ferramentas & Oficina, 🎁 Presentes) com botões de filtro e contagem.',
      'Cada produto recebe a categoria automaticamente pelo nome (mesmas regras da Vitrine 3demix.com.br) e pode ser corrigido no seletor do card — a correção vai também para a Vitrine.',
      'Histórico de Vendas com filtro por categoria, resumo de unidades/faturamento/lucro por categoria e coluna Categoria no CSV.',
      'Nova categoria 🛠️ Ferramentas & Oficina e regras automáticas mais precisas (filtro de linha e organizador de fios → Tech).'
    ]
  },
  {
    version: 'v2.30.0',
    date: '17/12/2026',
    title: 'Múltiplos Responsáveis em Tarefas + Notificação Automática para Todos',
    changes: [
      'Modal de Tarefas agora permite marcar 1, vários ou 👥 Todos os responsáveis em 1 clique com botões selecionáveis.',
      'Ao criar, editar, mover ou concluir uma tarefa com vários responsáveis, todos os marcados recebem a notificação no privado (WhatsApp) e na Central de Notificações, além do grupo da empresa.',
      'Filtros (👤 Minhas e por responsável), Placar 30d, alertas de prazo e Visão do Gerente atualizados para contabilizar tarefas compartilhadas.'
    ]
  },
  {
    version: 'v2.29.1',
    date: '17/12/2026',
    title: 'Donos Oficiais (Demetrios + Mônica) e Limpeza Automática de Contas Paralelas',
    current: false,
    changes: [
      'Apenas demetriosmiguel@gmail.com e monicadeandradealves@gmail.com são autorizados automaticamente como Donos (Admin) da 3DEMIX no Painel e nas regras do Firestore.',
      'Ao abrir o Painel, é executada automaticamente uma limpeza única que apaga as lojas/vitrines paralelas criadas pelas contas antigas e remove qualquer outro acesso não autorizado.'
    ]
  },
  {
    version: 'v2.29.0',
    date: '17/12/2026',
    title: 'Aprovação Obrigatória do Administrador para Novas Contas no Painel',
    current: false,
    changes: [
      'Bloqueio total na tela de entrada e no banco de dados (firestore.rules): nenhuma conta Google nova consegue entrar no painel nem criar outra loja sem sua aprovação manual.',
      'Novas contas veem a tela 🔒 Acesso Restrito — Solicitar Acesso; você recebe o pedido em tempo real em Equipe & Ponto → 🔑 Acesso Google da Equipe & Cargos com botões ✅ Aprovar (Colaborador), 👑 Co-Dono e 🚫 Recusar.'
    ]
  },
  {
    version: 'v2.28.1',
    date: '17/12/2026',
    title: 'Blindagem da Vitrine Oficial 3DEMIX (Sincronização Exclusiva com a Sua Loja)',
    current: false,
    changes: [
      'Corrigido o problema em que outra conta Google que acessou o Painel sobrescreveu o documento public_vitrine/loja com o catálogo padrão de 25 itens.',
      'A Vitrine (3demix.com.br) e as regras do Firestore agora são vinculadas exclusivamente à sua loja oficial 3DEMIX e equipe convidada — nenhuma outra conta pode mais alterar ou sobrescrever sua vitrine pública.'
    ]
  },
  {
    version: 'v2.28.0',
    date: '17/12/2026',
    title: 'Histórico Recolhível na Produção + Instagram e Avaliação no Google na Vitrine',
    current: false,
    changes: [
      'Aba Produção agora permite arquivar pedidos já enviados (botão 📦 no card ou 📦 Arquivar todos na coluna Enviado) para um bloco recolhido 📚 Histórico de Pedidos Enviados / Concluídos, mantendo a tela leve e pesquisável.',
      'Vitrine pública (3demix.com.br) agora exibe o botão ⭐ Avaliar no Google (https://g.page/r/Ccx8fhjrCX_wEBM/review) na seção de avaliações e no rodapé, além do link clicável do Instagram @3demix.bh.'
    ]
  },
  {
    version: 'v2.27.3',
    date: '16/12/2026',
    title: 'Ajuste Completo de Ponto (Data + Botão Excluir + Alerta de Ponto >16h)',
    current: false,
    changes: [
      'Modal ✏️ Ajustar Ponto agora permite alterar a Data do registro e traz botão 🗑️ Excluir Ponto (exclusivo para Dono/Admin, registrado na auditoria).',
      'Registros de ponto com mais de 16 horas (em aberto ou fechados após esquecimento) passam a exibir destaque visual ⚠️ >16h · Ajustar na tabela.'
    ]
  },
  {
    version: 'v2.27.2',
    date: '16/12/2026',
    title: 'Compatibilidade Automática para Cards de Uso Próprio Já na Produção',
    current: false,
    changes: [
      'Pedidos de Uso Próprio/Oficina/Presente criados antes da v2.27.1 agora calculam automaticamente o custo operacional (Luz + A1) e sincronizam o status com a fila da Produção sem precisar recriar nenhum card.'
    ]
  },
  {
    version: 'v2.27.1',
    date: '16/12/2026',
    title: 'Custo Operacional (Luz + A1) do Uso Interno no Fluxo de Caixa + Botão Reposto',
    current: false,
    changes: [
      'Impressões de Uso Próprio, Oficina e Presente/Amostra agora separam o custo do Filamento (já pago na compra do rolo, sem duplicar no caixa) do Custo Operacional (Energia CEMIG + Depreciação/Manutenção da A1 + Extras).',
      'O Custo Operacional abate automaticamente no Fluxo de Caixa do Dashboard assim que a peça é concluída na Produção (ou na hora, se não enviada para a fila), com botão 💰 Reposto caso você reembolse o caixa da loja.'
    ]
  },
  {
    version: 'v2.27.0',
    date: '16/12/2026',
    title: 'Editar Pedido na Produção (Trocar Filamento/Cor, Qtd, Preço, Prazo + Ajuste Automático de Estoque)',
    current: false,
    changes: [
      'Novo botão ✏️ em cada card da aba Produção para editar cliente, WhatsApp, quantidade, valor, prazo, observações e os filamentos/cores exatos usados naquele pedido.',
      'Se o pedido já teve baixa de estoque (Uso Próprio/Oficina ou pedido já concluído), ao trocar o filamento ou gramas o sistema devolve automaticamente os gramas do rolo antigo e desconta do novo rolo.',
      'Cards da Produção agora exibem os filamentos/cores selecionados com bolinha colorida para facilitar a conferência na impressora.'
    ]
  },
  {
    version: 'v2.26.2',
    date: '16/12/2026',
    title: 'Correção do Aviso WhatsApp para Uso Próprio / Oficina / Presentes',
    current: false,
    changes: [
      'Corrigidos os parâmetros de disparo em confirmInternalUse (whatsappGroupMessage + whatsappTargets) para que impressões de Uso Próprio, Oficina e Presente/Amostra avisem imediatamente no grupo 3DEMIX EQUIPE e no privado do responsável atribuído.'
    ]
  },
  {
    version: 'v2.26.1',
    date: '16/12/2026',
    title: 'Miniatura da Peça com Zoom ao Passar o Mouse nos Cards da Produção',
    current: false,
    changes: [
      'Cada card na aba Produção agora exibe uma miniatura discreta da peça ao lado do nome; ao passar o mouse por cima, a foto amplia automaticamente (280×280px) para conferir rapidamente qual peça imprimir.'
    ]
  },
  {
    version: 'v2.26.0',
    date: '16/12/2026',
    title: 'Uso Próprio, Oficina & Presentes/Amostras a Preço de Custo + Fila da Produção',
    current: false,
    changes: [
      'Novo botão 🏠 Uso Próprio na Calculadora e no menu ⋯ do Catálogo para imprimir peças para Uso Próprio, Oficina ou Presente/Amostra pagando apenas o Custo Real (filamento + energia + máquina A1, com opção de incluir embalagem ou mão de obra).',
      'Desconta automaticamente os gramas do estoque, soma as horas no horímetro da A1, envia direto para a coluna "A Fazer" da Produção com selo dedicado (sem exigir PIX e sem WhatsApp para cliente) e avisa o grupo 3DEMIX EQUIPE.',
      'Histórico separado em "🏠 Uso Próprio, Oficina & Presentes/Amostras" abaixo de Vendas (com opção de Estornar) — sem misturar nem distorcer Faturamento ou Meta de Lucro.'
    ]
  },
  {
    version: 'v2.25.7',
    date: '16/12/2026',
    title: 'Escolha da Foto de Capa direto no Catálogo e na Calculadora',
    current: false,
    changes: [
      'No Catálogo, clique na foto da peça (ou no botão "📷 N fotos · ★ Capa" / menu ⋯) para ver toda a galeria, escolher qual foto será a ★ Capa principal da Vitrine ou remover fotos em 1 clique.',
      'Na Calculadora (cadastro/edição), clicar diretamente na miniatura ou no botão "Capa" já define imediatamente a foto principal da peça.',
      'Botão "📷 Foto" no card do Catálogo agora também envia para o Firebase Storage e define a nova foto como capa preservando o restante da galeria.'
    ]
  },
  {
    version: 'v2.25.6',
    date: '16/12/2026',
    title: 'Margem de Segurança Centralizada para Energia CEMIG (+30% padrão)',
    current: false,
    changes: [
      'Adicionado o campo "Margem Segurança Energia (%)" em Estoque & Config → Loja, A1 & Energia (padrão 30%, cobrindo pico de aquecimento inicial, AMS Lite e bandeiras tarifárias em todas as peças de uma só vez).'
    ]
  },
  {
    version: 'v2.25.5',
    date: '16/12/2026',
    title: 'Prévia Ampliada ao Passar o Mouse nas Fotos da Calculadora',
    current: false,
    changes: [
      'Ao passar o mouse sobre qualquer miniatura na galeria da Calculadora, uma prévia ampliada (280×280px) aparece ao lado mostrando a peça inteira, o número da foto e o tamanho — facilitando identificar fotos repetidas ou escolher a melhor capa.'
    ]
  },
  {
    version: 'v2.25.4',
    date: '16/12/2026',
    title: 'Carrossel da Vitrine Mais Fluido (Zero Seleção Azul, Setas Vidro, Swipe e Teclado)',
    current: false,
    changes: [
      'Botões de navegação da galeria de fotos da Vitrine redesenhados em efeito vidro com SVG nítido, fixos no DOM e com user-select: none (fim da seleção azul ao clicar rápido).',
      'Adicionado contador discreto (ex: 2 / 4), suporte a deslizar o dedo (swipe) no celular e setas ← / → no teclado.'
    ]
  },
  {
    version: 'v2.25.3',
    date: '16/12/2026',
    title: 'Importação Limpa (Sem Herdar Dados) + Detector Real de Acessórios Extras',
    current: false,
    changes: [
      'Ao importar um novo .gcode.3mf/.3mf/.gcode, a Calculadora agora limpa 100% os dados da peça anterior (Acessórios Extras volta para R$ 0,00, Embalagem para R$ 3,50, fotos, vídeo, oferta e modo de edição).',
      'Novo detector automático que analisa o arquivo (guias/BOM embutidos, pausas M400 U1 no G-code, parafusos M2–M5, ímãs, rolamentos, molas, LED) e informa com clareza se há indício de acessório extra ou se está zerado em R$ 0,00.'
    ]
  },
  {
    version: 'v2.25.2',
    date: '16/12/2026',
    title: 'Extração Automática de Vídeo + Fotos de Arquivos .gcode.3mf/.3mf',
    current: false,
    changes: [
      'Se o arquivo .gcode.3mf/.3mf importado na Calculadora contiver vídeo embutido (.mp4, .webm ou .mov até 20 MB), ele agora também é carregado automaticamente junto com as fotos e enviado para o Firebase Storage ao salvar.'
    ]
  },
  {
    version: 'v2.25.1',
    date: '16/12/2026',
    title: 'Multi-fotos Automáticas do .3mf + Enquadramento Sem Corte na Vitrine (PC e Celular)',
    current: false,
    changes: [
      'Ao importar um .gcode.3mf/.3mf com várias fotos embutidas, todas são carregadas automaticamente na Calculadora; se passar do limite de 6 fotos, o sistema avisa e deixa você excluir no ✕ quais não quiser antes de salvar.',
      'Corrigido o layout do modal da peça e dos cards na Vitrine (3demix.com.br): fotos agora exibem a peça inteira sem cortes (object-fit: contain), sem barra de rolagem horizontal e totalmente responsivo no PC e celular.'
    ]
  },
  {
    version: 'v2.25.0',
    date: '16/12/2026',
    title: 'Galeria com até 6 Fotos + Vídeo Curto por Peça + Monitor de Uso (5 GB)',
    current: false,
    changes: [
      'Agora é possível enviar até 6 fotos por produto (com escolha de foto de capa) e 1 vídeo curto (MP4/WebM/MOV até 20 MB) direto na Calculadora.',
      'Vitrine 3demix.com.br ganhou carrossel interativo de fotos + player de vídeo embutido no detalhe da peça e selos discretos nos cards.',
      'Nova sub-aba ☁️ Armazenamento em Estoque & Config mostrando barra de uso do limite grátis de 5 GB do Firebase Storage, arquivos mais pesados e limpeza em 1 clique de arquivos órfãos.'
    ]
  },
  {
    version: 'v2.24.0',
    date: '16/12/2026',
    title: 'Importação Automática da Foto de Capa de Arquivos .gcode.3mf e .gcode',
    current: false,
    changes: [
      'Ao importar arquivos fatiados (.gcode.3mf, .3mf ou .gcode) na Calculadora, a imagem da peça embutida (Model Pictures / plate_1 / thumbnail) é extraída e carregada automaticamente como foto do produto.',
      'Compressão automática com fundo branco para PNGs transparentes do Bambu Studio/OrcaSlicer, pronta para salvar no catálogo e publicar na Vitrine sem precisar subir foto manualmente.'
    ]
  },
  {
    version: 'v2.23.1',
    date: '15/12/2026',
    title: 'Observações com Histórico nas Tarefas + Resumo Obrigatório ao Concluir',
    current: false,
    changes: [
      'Botão 📝 de Observações em cada tarefa com histórico permanente (data/hora de Brasília, autor e envio automático no grupo 3DEMIX EQUIPE + privado do responsável).',
      'Resumo de Conclusão obrigatório ao fechar qualquer tarefa (botão Concluir ou arrastar para Concluído), exibido no card concluído e enviado no WhatsApp.'
    ]
  },
  {
    version: 'v2.22.0',
    date: '15/12/2026',
    title: 'Homologação para Vendas: Horário Brasília nos Pedidos, Vitrine Tempo Real, PIX Exclusivo e Cards WhatsApp',
    current: false,
    changes: [
      'Data e horário exatos de criação (DD/MM/AAAA HH:mm, fuso de Brasília) visíveis diretamente em todos os cards da Produção.',
      'Sincronização automática em tempo real (Firestore onSnapshot) entre Painel e Vitrine (produtos, preços, fotos e configs sem Ctrl+F5 em PC e celular).',
      'Controle centralizado de Meios de Pagamento (somente PIX habilitado inicialmente, bloqueio no frontend e firestore.rules), aviso de comprovante obrigatório antes de produzir e botão Confirmar PIX na Produção.',
      'Padronização de todas as mensagens ao cliente no WhatsApp com https://3demix.com.br para sempre exibir o card visual oficial da 3DEMIX.'
    ]
  },
  {
    version: 'v2.21.0',
    date: '15/12/2026',
    title: 'Botão WhatsApp via Robô + Busca na Produção + Cancelamento com Motivo',
    current: false,
    changes: [
      'Botão verde de WhatsApp nos cards da Produção agora envia o aviso de status diretamente pela fila do Robô WhatsApp (sem abrir wa.me).',
      'Nova barra de busca em tempo real na aba Produção por número do pedido (#3DX...), cliente, produto ou responsável.',
      'Cancelamento estruturado de pedidos com motivo obrigatório, aviso automático ao cliente via Robô, aviso no grupo 3DEMIX EQUIPE, remoção automática da tarefa vinculada e seção recolhida "Ver pedidos cancelados" na Vitrine.'
    ]
  },
  {
    version: 'v2.20.0',
    date: '15/12/2026',
    title: 'Grupo da Empresa (3DEMIX EQUIPE) + Privado Focado por Responsável',
    current: false,
    changes: [
      'Todos os eventos de Pedidos, Produção, Observações, Tarefas e Alertas SLA são enviados automaticamente para o grupo interno 3DEMIX EQUIPE no WhatsApp (isolado do TM Vôlei).',
      'No privado de cada colaborador chegam apenas os pedidos e tarefas atribuídos diretamente a ele (sem spam de itens de outros membros).',
      'Privado do cliente permanece 100% dedicado a confirmação + Pix, etapas do Kanban e observações visíveis.'
    ]
  },
  {
    version: 'v2.19.0',
    date: '15/12/2026',
    title: 'Observações nos Pedidos + Central de Notificações + Robô Integrado + Visão do Gerente',
    current: false,
    changes: [
      'Observações com histórico completo nos pedidos (data, hora, autor, opção "Visível ao cliente" ou "Nota interna"), sincronizadas ao vivo na Área do Cliente da Vitrine com aviso automático no WhatsApp.',
      'Central de Notificações em tempo real no topo do Painel (sino com contador, lidas/não lidas, severidade Informativa/Importante/Urgente, clique abre direto o pedido ou tarefa) + Monitor da Fila do Robô WhatsApp com botão Reenviar.',
      'Responsável por pedido no Kanban + criação automática de tarefa na aba Tarefas quando chega pedido novo da Vitrine + filtros rápidos (Meus Pedidos, Sem Responsável, Parados).',
      'Nova aba "📊 Visão do Gerente" em Equipe & Ponto com carga e produtividade por colaborador, tempo médio de atendimento e alertas automáticos de SLA (pedidos parados > 24h/48h, sem responsável, tarefas atrasadas e sobrecarga).'
    ]
  },
  {
    version: 'v2.18.0',
    date: '14/12/2026',
    title: 'Cotação Real de Frete via Melhor Envio na Vitrine (Peso Automático do Catálogo)',
    current: false,
    changes: [
      'Cálculo real de frete (PAC, SEDEX, Jadlog e transportadoras do Melhor Envio) direto na sacola da Vitrine via Cloud Function V2 (southamerica-east1).',
      'Peso automático: usa o peso em gramas do filamento que já existe em cada peça do catálogo + peso padrão da embalagem (configurável no Painel).',
      'Nova configuração "📦 Frete & Embalagem Padrão (Melhor Envio)" em Configurações → Loja, A1 & Energia (CEP de origem 31525-020, embalagem, caixa padrão e faixa opcional de Frete Grátis).',
      'Frete escolhido pelo cliente soma automaticamente nos totais Pix/Cartão, salva no pedido (store_orders), aparece no Kanban e vai detalhado na mensagem do WhatsApp.'
    ]
  },
  {
    version: 'v2.17.0',
    date: '14/12/2026',
    title: 'Área do Cliente na Vitrine + Integração Kanban + Robô WhatsApp + Avaliações',
    current: false,
    changes: [
      'Vitrine 3demix.com.br agora tem botão "Entrar / Conta" (Google e E-mail/Senha), perfil do cliente com WhatsApp obrigatório, Retirada em BH ou Entrega com busca automática de CEP (ViaCEP).',
      'Checkout oficial na sacola grava pedidos em store_orders, exibe chave Pix Copia e Cola e envia confirmação automática para a fila do robô whatsapp-bot.',
      'Pedidos da vitrine caem automaticamente na coluna "A Fazer" da aba Produção (Kanban); ao mover qualquer card (A Fazer → Imprimindo → Embalando → Enviado), o cliente vê ao vivo em "Meus Pedidos" e o robô WhatsApp envia aviso automático.',
      'Avaliações pós-entrega (1 a 5 estrelas): notas 4–5 copiam o texto e oferecem botão "Avaliar no Google ⭐"; notas 1–3 direcionam ao WhatsApp de atendimento. Painel ganhou moderação (Aprovar/Excluir) e campo do link Google Meu Negócio.'
    ]
  },
  {
    version: 'v2.16.0',
    date: '09/12/2026',
    title: 'Acesso por Código da Equipe + Convite WhatsApp + Promoção para Co-Dono',
    current: false,
    changes: [
      'Código único da equipe (ex: 3DEMIX-4829) + botão "💬 Convidar no WhatsApp" em Equipe & Ponto → Equipe & Crachás.',
      'Colaboradores entram com o próprio Google usando o link ou o código da equipe, escolhem seu nome em 1 clique ("Quem é você?") e passam a ver toda a loja em tempo real.',
      'Dono pode promover colaboradores de confiança para 👑 Co-Dono (com poderes de administração da equipe e da loja), rebaixar ou remover acessos a qualquer momento.',
      'Novo selo no topo do painel mostra claramente a loja e o cargo atual (🏠 Dono / 👑 Co-Dono / 🤝 Equipe).'
    ]
  },
  {
    version: 'v2.15.0',
    date: '09/12/2026',
    title: 'Acesso Simplificado da Equipe (1 Só Login Google + Loja Compartilhada + Crachás na Nuvem)',
    current: false,
    changes: [
      'Acesso da equipe sem confusão: cadastre o E-mail Google de cada colaborador em Equipe & Ponto → Equipe & Crachás e eles entram direto na loja 3DEMIX com o próprio Google, vendo as mesmas tarefas, pedidos, vendas e ponto em tempo real.',
      'Fim do duplo login: quem entra com o próprio e-mail Google já é reconhecido automaticamente (sem precisar digitar PIN toda vez); o PIN/Crachá continua disponível para trocar operador no PC da oficina e bater ponto.',
      'Crachás Salvos agora sincronizam automaticamente na nuvem (aparecem no PC e no celular de toda a equipe).'
    ]
  },
  {
    version: 'v2.14.1',
    date: '09/12/2026',
    title: 'Tarefas Ultra-Limpas em Telas Menores + Correção de Modais em Tela Cheia',
    current: false,
    changes: [
      'Corrigido modo Tela Cheia em Tarefas e Produção: agora os botões + Nova Tarefa, Editar e + Novo Pedido abrem normalmente por cima da tela cheia.',
      'Em telas menores (celular/tablet), a aba Tarefas agora usa uma lista ultra-limpa estilo Todoist (1 linha por tarefa, bolinha de 1 toque e expansão suave para ver checklist/detalhes).',
      'Em telas grandes, os cards do Kanban de Tarefas ficaram 50% mais enxutos com faixa lateral de prioridade e filtros/placar recolhíveis.'
    ]
  },
  {
    version: 'v2.14.0',
    date: '09/12/2026',
    title: 'Novo Módulo 📋 Tarefas (To-Do Kanban) com Responsável, Checklist, Recorrência e Placar',
    current: false,
    changes: [
      'Novo menu 📋 Tarefas no painel com 4 colunas Arrastar & Soltar (A Fazer ⇄ Em Andamento ⇄ Revisão ⇄ Concluído), responsável integrado à Equipe, prioridade, categoria e prazo com alertas.',
      'Checklist interativo direto no card com barra de progresso e Tarefas Recorrentes (Diária, Semanal ou Mensal) que recriam automaticamente a próxima rotina ao concluir.',
      '🏆 Placar de produtividade (30 dias), filtro rápido "👤 Minhas Tarefas", envio da tarefa no WhatsApp em 1 clique, impressão da Lista do Dia na Epson TM-T20 (80mm) e modo 📺 Tela Cheia.'
    ]
  },
  {
    version: 'v2.13.0',
    date: '09/12/2026',
    title: 'Novo Menu Equipe & Ponto (PIN + Sensor de Crachá) + Auditoria Completa',
    current: false,
    changes: [
      'Identificação obrigatória ao abrir o painel por código PIN ou aproximando o Crachá no sensor (leitor RFID/NFC USB de mesa ou NFC no celular Android), com opção de já bater Entrada automaticamente.',
      'Novo menu ⏱️ Equipe & Ponto com Cartão de Ponto (Entrada, Pausa e Saída), batida rápida por sensor/quiosque, cronômetro ao vivo de quem está trabalhando e resumo de horas Hoje / Semana / Mês com exportação CSV.',
      'Auditoria completa (📜 Registro de Alterações): toda inclusão, edição, movimentação, venda ou exclusão fica gravada na nuvem com quem fez, data e hora exata (protegida contra exclusão).',
      'Controle de permissão Admin vs Operador: apenas o Administrador pode cadastrar equipe/crachás, ajustar pontos antigos, excluir vendas/produtos/estoque ou alterar configurações críticas.'
    ]
  },
  {
    version: 'v2.12.0',
    date: '09/12/2026',
    title: 'Auditoria Completa + Kanban Arrastar e Soltar + Modo Monitor Tela Cheia + Termômetro de Prazos',
    current: false,
    changes: [
      'Fila de Produção agora permite arrastar e soltar (Drag & Drop) os cards entre todas as colunas (para frente e para trás), mantendo também os botões de avançar e voltar.',
      'Novo botão 📺 Tela Cheia (Monitor) na aba Produção com relógio ao vivo e atualização automática, ideal para deixar acompanhando em uma TV ou segundo monitor.',
      'Novo 🌡️ Termômetro de Prazos + Plano de Ação ("O que fazer para ficar em dia") mostrando atrasados, vencendo hoje/amanhã, carga horária da A1 e alertas se algum filamento vai faltar para a fila.',
      'Auditoria geral de cálculos e estabilidade: corrigida prévia de lucro no Mercado Livre (>= R$ 79), recálculo automático da despesa na importação de notas, truncamento de nomes na imagem do orçamento WhatsApp, reset de campos entre orçamentos e paridade da vitrine 3demix.com.br.'
    ]
  },
  {
    version: 'v2.11.0',
    date: '09/12/2026',
    title: 'Catálogo & Vendas Repaginado + Cadastro de Clientes + Crachás em Lote A4',
    current: false,
    changes: [
      'Aba Catálogo & Vendas repaginada e muito mais limpa: separada em 2 sub-abas (Meu Catálogo e Histórico de Vendas), menus agrupados (Vitrine e Ferramentas) e cards enxutos com destaque no Pix e menu ⋯.',
      'Botão + Novo Cliente e edição rápida (✏️) na aba Produção → Meus Clientes, com nome, WhatsApp e observações (já integrado à busca do Orçamento).',
      'Crachá 3DEMIX agora permite salvar crachás criados (com foto e enquadramento) e selecionar vários para imprimir todos juntos em uma única folha A4 (até 4 pares Frente+Verso ou 9 Frentes por folha).'
    ]
  },
  {
    version: 'v2.10.2',
    date: '09/12/2026',
    title: 'Busca e Seleção de Cliente Cadastrado no Orçamento',
    current: false,
    changes: [
      'No Orçamento Profissional (PDF / WhatsApp), agora você pode buscar e selecionar qualquer cliente já cadastrado por nome ou telefone, preenchendo nome e WhatsApp automaticamente.'
    ]
  },
  {
    version: 'v2.10.1',
    date: '09/12/2026',
    title: 'Copiar Foto no Anúncio + Foto & Envio Visual no Orçamento WhatsApp',
    current: false,
    changes: [
      'Gerador de Anúncio (Shopee/ML/Instagram) agora exibe a foto do produto com botões 🖼️ Copiar Foto (Ctrl+V direto) e ⬇️ Baixar.',
      'Orçamento Profissional (PDF A4) agora exibe a foto de cada produto na tabela de itens.',
      'Novo botão 💬 Mandar p/ WhatsApp que gera o orçamento no mesmo layout visual 3DEMIX (PNG em alta resolução) pronto para enviar no WhatsApp do cliente no celular ou PC!'
    ]
  },
  {
    version: 'v2.10.0',
    date: '09/12/2026',
    title: 'Mega Pacote de Vendas 3DEMIX (5 Novidades)',
    current: false,
    changes: [
      '📸 Foto já na Calculadora + botão Mostrar/Ocultar na Vitrine (3demix.com.br) em 1 clique no Catálogo.',
      '🏷️ Selo ★ Mais Vendido e Preço Promocional "De / Por" direto na Calculadora e exibidos automaticamente na vitrine 3demix.com.br.',
      '📝 Gerador de Anúncio Pronto (Shopee, Mercado Livre e Instagram/Reels) com título SEO e descrição completa em 1 clique no Catálogo.',
      '👥 Mini CRM de Clientes na aba Produção + botão de Aviso Rápido no WhatsApp personalizado conforme a etapa do pedido.',
      '📄 Orçamento Profissional em PDF (A4 3DEMIX) com múltiplos itens, desconto, prazo, validade e chave Pix.'
    ]
  },
  {
    version: 'v2.9.2',
    date: '09/12/2026',
    title: 'Liberada Exclusão do Último Filamento do Estoque',
    current: false,
    changes: [
      'Agora é possível excluir todos os filamentos padrão (inclusive o último rolo restante) para zerar e importar seu estoque real pela Nota Fiscal / Cupom.'
    ]
  },
  {
    version: 'v2.9.1',
    date: '09/12/2026',
    title: 'Tela Estoque & Configurações Reorganizada + Correção de Inputs',
    current: false,
    changes: [
      'Aba Estoque & Config reorganizada em 4 sub-abas limpas: Filamentos, Despesas, Loja/A1/Energia e Taxas/Backup (muito menos poluição visual).',
      'Corrigido o campo R$/kg que vazava para fora do card de filamento em telas menores e fonte Grande.',
      'Cards de filamento mais espaçosos (até 3 por linha) com botões alinhados (Etiqueta, - Perda, +1 kg) e cabeçalhos sem quebra de linha.'
    ]
  },
  {
    version: 'v2.9.0',
    date: '09/12/2026',
    title: 'Importador de Nota Fiscal & Cupom de Filamentos (XML + PDF + Foto OCR)',
    current: false,
    changes: [
      'Novo botão 📄 Importar Nota / Cupom na aba Estoque & Config aceitando XML (NF-e/NFC-e), PDF (DANFE) e Foto/Print de cupom (OCR local grátis em Português) tudo no mesmo lugar.',
      'Detecta automaticamente material (PLA, PETG, ABS, TPU, ASA), peso (1kg, 500g, etc.), cor aproximada e preço real por kg (com frete e desconto rateados no XML).',
      'Tela de conferência inteligente: sugere somar ao rolo já existente no estoque ou criar um novo rolo, e permite lançar o total direto nas Despesas do Fluxo de Caixa.'
    ]
  },
  {
    version: 'v2.8.0',
    date: '08/12/2026',
    title: 'Novo Menu Crachá 3DEMIX (3 Modelos + Enquadramento de Rosto)',
    current: false,
    changes: [
      'Nova aba Crachá 3DEMIX no menu lateral para criar crachás profissionais Frente e Verso prontos para impressão/PDF em tamanho real (PVC 54×86mm ou Evento 70×100mm).',
      'Escolha entre os 3 modelos oficiais: Azul Noite Tech, Clean Corporativo e Faixa Lateral Estúdio.',
      'Opção de Crachá Sem Furo (padrão) ou Com Furo para cordão.',
      'Upload de foto com controle de enquadramento do rosto: arraste a foto, ajuste zoom/posição e clique em 🎯 Centralizar Rosto.',
      'QR Code real gerado automaticamente no verso apontando para https://3demix.com.br.'
    ]
  },
  {
    version: 'v2.7.0',
    date: '08/12/2026',
    title: 'Integração Ao Vivo com a Bambu Lab A1 Combo (Windows + Celular)',
    current: false,
    changes: [
      'Novo card Ao Vivo da Bambu Lab A1 Combo no Dashboard: progresso %, tempo restante, camada atual, temperaturas do bico/mesa e leitura dos 4 slots do AMS Lite.',
      'Ponte local leve para Windows (bambu-bridge/INICIAR-PONTE-A1.bat) que conecta na A1 pelo Wi-Fi da casa sem precisar desligar a nuvem da Bambu.',
      'Espelhamento automático para a nuvem (Firebase) para acompanhar sua impressão pelo celular mesmo fora de casa.',
      'Horímetro automático: cada impressão concluída na A1 soma as horas reais nos alertas de manutenção preventiva.'
    ]
  },
  {
    version: 'v2.6.0',
    date: '08/12/2026',
    title: 'Identidade Visual 3DEMIX + Sincronização Completa da Vitrine',
    current: false,
    changes: [
      'Painel administrativo, tela de login, PWA e cupons térmicos 80mm atualizados para a nova identidade visual 3DEMIX (Azul Royal, Ciano Elétrico, Azul Noite e tipografia Montserrat).',
      'Corrigida a sincronização da Vitrine Pública (https://3demix.com.br): o painel agora publica automaticamente todos os produtos no documento public_vitrine/loja no Firestore ao entrar e ao salvar alterações.',
      'Adicionado botão 🔄 Sincronizar Vitrine no Catálogo & Vendas e proteção automática contra o limite de 1 MB do Firestore.',
      'QR Codes, compartilhamento de link e orçamentos do WhatsApp atualizados para 3DEMIX e https://3demix.com.br.'
    ]
  },
  {
    version: 'v2.4.0',
    date: '03/12/2026',
    title: 'Site Exclusivo e Curto da Vitrine (meumundo3d.web.app)',
    current: false,
    changes: [
      'Vitrine Pública separada em site próprio e curto: https://meumundo3d.web.app (sem /vitrine.html e totalmente isolada do painel administrativo).',
      'Painel administrativo mantido exclusivo em https://meumundo3dpainel.web.app.',
      'QR Codes dos cupons térmicos (Epson TM-T20) e botão Copiar Link Vitrine agora apontam direto para https://meumundo3d.web.app.'
    ]
  },
  {
    version: 'v2.3.6',
    date: '02/12/2026',
    title: 'Prévia em Modal Integrado + Impressão Direta (--kiosk-printing)',
    current: false,
    changes: [
      'Mantido o modal bonito de prévia do cupom 80mm com botão Imprimir Agora pronto para saída direta na Epson TM-T20.'
    ]
  },
  {
    version: 'v2.3.5',
    date: '02/12/2026',
    title: 'Impressão Direta na Prévia do Chrome',
    current: false,
    changes: [
      'Removido o modal intermediário: ao clicar em imprimir, já abre direto a tela de prévia e impressão da Epson TM-T20.'
    ]
  },
  {
    version: 'v2.3.4',
    date: '02/12/2026',
    title: 'Prévia Integrada do Cupom 80mm no Painel',
    current: false,
    changes: [
      'A prévia do cupom térmico agora abre como um modal bonito dentro do próprio painel (sem popup about:blank), pronto para impressão direta em 1 clique com --kiosk-printing.'
    ]
  },
  {
    version: 'v2.3.3',
    date: '02/12/2026',
    title: 'Impressão Térmica Direta (Sem Janela Intermediária)',
    current: false,
    changes: [
      'Ao clicar em qualquer botão de impressão 80mm, o sistema chama a impressão direto sem abrir janela de prévia intermediária.'
    ]
  },
  {
    version: 'v2.3.2',
    date: '02/12/2026',
    title: 'Ajuste de Margens na Epson TM-T20 (Sem Cortes)',
    current: false,
    changes: [
      'Ajustada a largura útil dos cupons térmicos para 66mm (dentro dos 72mm imprimíveis da Epson TM-T20) com margens laterais de segurança para evitar cortes nas bordas.'
    ]
  },
  {
    version: 'v2.3.1',
    date: '02/12/2026',
    title: 'Impressão Térmica Epson TM-T20 Mais Escura e Nítida',
    current: false,
    changes: [
      'Substituída a fonte fina Courier New por Arial encorpada (negrito 700/900) com maior contraste nos cupons 80mm/58mm para sair bem escuro na Epson TM-T20.'
    ]
  },
  {
    version: 'v2.3.0',
    date: '02/12/2026',
    title: 'Integração Impressora Térmica Epson TM-T20 (80mm)',
    current: false,
    changes: [
      'Novo formato Cupom Térmico 80mm (Epson TM-T20) no Cartão de Cuidados com logo P&B, dicas e QR Code.',
      'Botão 🖨️ Cupom no Histórico de Vendas para imprimir Comprovante Não Fiscal 80mm para o cliente.',
      'Botão 🖨️ nos pedidos da Fila de Produção para imprimir Ficha de Produção / Conferência 80mm.',
      'Botão 🖨️ nos rolos de filamento para imprimir Etiqueta de Identificação do carretel (peso, material e data).',
      'Botão 🖨️ 80mm na Calculadora para imprimir Orçamento rápido para clientes presenciais.',
      'Configuração de largura da bobina (80mm Epson TM-T20 ou 58mm) em Estoque & Config.'
    ]
  },
  {
    version: 'v2.2.1',
    date: '29/11/2026',
    title: 'Preço no Cartão visível no Catálogo',
    current: false,
    changes: [
      'Adicionada a caixinha de preço no Cartão direto nos cards do Catálogo (Pix, Cartão, Shopee e ML) atualizando em tempo real com a taxa configurada.'
    ]
  },
  {
    version: 'v2.2.0',
    date: '29/11/2026',
    title: 'Vitrine Turbinada para Vendas',
    current: false,
    changes: [
      'Sacola / Carrinho de Compras na Vitrine Pública com barra flutuante e envio do pedido completo no WhatsApp.',
      'Seletor clicável de cores direto em cada produto (puxado do estoque real).',
      'Categorias amigáveis para o cliente final (Gamer, Casa & Organização, Tech & Escritório, Chaveiros & Presentes).',
      'Banner de loja com selos de confiança, destaque de desconto no Pix, seção de Peça Personalizada e FAQ rápido.'
    ]
  },
  {
    version: 'v2.1.0',
    date: '29/11/2026',
    title: 'Menu Lateral Retrátil & Letras Maiores',
    current: false,
    changes: [
      'Novo menu lateral retrátil (Sidebar) no PC — clique no botão ☰ ou na seta para recolher/expandir e aproveitar a tela cheia.',
      'Menu deslizante (Drawer) otimizado para celular e tablets.',
      'Tipografia aumentada por padrão para leitura muito mais confortável em todo o sistema.',
      'Controle rápido de tamanho da letra (A- / A / A+ e botão Aa+ no topo) salvo por dispositivo.'
    ]
  },
  {
    version: 'v2.0.0',
    date: '27/11/2026',
    title: 'Mega Atualização — Gestão Completa 3D',
    current: false,
    changes: [
      'Correção da edição de produtos: agora atualiza o item original no catálogo sem duplicar.',
      'Suporte a múltiplas cores AMS Lite (até 4 filamentos/pesos por peça) com baixa proporcional em cada rolo.',
      'Importador automático de arquivos .gcode e .3mf fatiados direto do Bambu Studio.',
      'Nova aba Produção (Kanban: A fazer → Imprimindo → Embalando → Enviado) integrada às vendas e estoque.',
      'Vitrine Pública compartilhável (/vitrine) com cores em estoque e botão Pedir no WhatsApp.',
      'Simulador de Preço Psicológico (,90), Cupons de Campanha, Frete Grátis ML ≥ R$79, Mesa Cheia/Atacado e Montador de Kits.',
      'Horímetro automático e checklist de Manutenção Preventiva da Bambu Lab A1 Combo.',
      'Dashboard com filtro de período, gráfico por canal, Meta Mensal, previsão de Payback e Fluxo de Caixa Real (Despesas).',
      'Registro de perdas/protótipos no estoque, busca/filtros no catálogo, orçamento pronto pro WhatsApp e exportação CSV.',
      'Gerador de Cartão de Cuidados / Etiqueta com QR Code em PDF (A4 ou Térmica 10×15cm).',
      'Proteção contra limite de 1 MB do Firestore (imagens separadas), PWA instalável e Modo Escuro (Dark Mode).'
    ]
  },
  {
    version: 'v1.1.0',
    date: '27/11/2026',
    title: 'Indicador de Versão & Histórico',
    current: false,
    changes: [
      'Adicionado indicador de versão clicável no cabeçalho e no rodapé da tela.',
      'Novo modal de Histórico de Versões para acompanhar todas as atualizações do painel.',
      'Deploy automático configurado via GitHub Actions para o Firebase Hosting.'
    ]
  },
  {
    version: 'v1.0.0',
    date: '27/11/2026',
    title: 'Versão Inicial — Meu Mundo 3D',
    current: false,
    changes: [
      'Painel com acompanhamento de retorno da Bambu Lab A1 Combo, faturamento e lucro líquido.',
      'Calculadora de precificação 3D com filamento, energia (CEMIG), depreciação e taxas por canal.',
      'Catálogo de peças com fotos, registro de vendas e baixa automática de estoque.',
      'Sincronização em tempo real na nuvem (Firebase) entre PC e celular, além de backup JSON.'
    ]
  }
];

const MAINTENANCE_TASKS = [
  { id: 'lube_rails', title: 'Lubrificar trilhos X / Y / Z', intervalHours: 50, tip: 'Óleo lubrificante no eixo X/Y e graxa no fuso Z.' },
  { id: 'clean_nozzle', title: 'Limpar bico & extrusora', intervalHours: 100, tip: 'Cold pull / limpeza externa do bico e engrenagens.' },
  { id: 'dry_ams', title: 'Revisar AMS Lite & secar PETG', intervalHours: 150, tip: 'Checar umidade dos rolos e limpar sensores do AMS.' },
  { id: 'check_ptfe', title: 'Revisar tubos PTFE & correias', intervalHours: 300, tip: 'Verificar folga nos tubos PTFE e tensão das correias.' }
];

const DEFAULT_STATE = {
  config: {
    printerVal: 3277.49,
    printerLife: 3000,
    maintPerHour: 0.25,
    kwhQty: 242,
    kwhTotal: 285.53,
    energyMarginPct: 30,
    laborRate: 25.00,
    failRate: 10,
    defaultPack: 3.50,
    defaultMargin: 35,
    taxRate: 0,
    monthlyGoal: 1500,
    mlFreeShipCost: 19.90,
    whatsapp: '',
    instagram: DEFAULT_INSTAGRAM_HANDLE,
    pixKey: 'contato@3demix.com.br',
    googleReviewUrl: DEFAULT_GOOGLE_REVIEW_URL,
    originCep: '31525-020',
    packWeightGrams: 100,
    boxHeight: 8,
    boxWidth: 12,
    boxLength: 17,
    freeShipMin: 0,
    basePrinterHours: 0,
    thermalRollWidth: 80,
    channels: [
      { id: 'pix', name: 'Venda Direta (Pix)', comm: 0, fixed: 0 },
      { id: 'card', name: 'Venda Direta (Cartão)', comm: 4.99, fixed: 0 },
      { id: 'shopee', name: 'Shopee (CPF)', comm: 20, fixed: 4.50 },
      { id: 'ml_classic', name: 'ML Clássico (< R$79)', comm: 14, fixed: 6.50 },
      { id: 'ml_premium', name: 'ML Premium (< R$79)', comm: 19, fixed: 6.50 }
    ]
  },
  filaments: [
    { id: 'pla_preto', name: 'PLA Preto Eclipse (3D Lab)', type: 'PLA', watts: 100, priceKg: 74.90, totalGrams: 1000, leftGrams: 1000, color: '#1F2937' },
    { id: 'pla_branco', name: 'PLA Branco Aurora (3D Lab)', type: 'PLA', watts: 100, priceKg: 74.90, totalGrams: 1000, leftGrams: 1000, color: '#E5E7EB' },
    { id: 'pla_azul', name: 'PLA Azul Horizonte (3D Lab)', type: 'PLA', watts: 100, priceKg: 74.90, totalGrams: 1000, leftGrams: 1000, color: '#1D4ED8' },
    { id: 'petg_preto', name: 'PETG Preto Eclipse (3D Lab)', type: 'PETG', watts: 130, priceKg: 74.90, totalGrams: 1000, leftGrams: 1000, color: '#0F172A' }
  ],
  catalog: [
    { id: 'c1', name: 'Suporte de Toalha em Arco c/ Trava de Bolinha', filId: 'petg_preto', weight: 35, hours: 1, mins: 15, labor: 8, extras: 1.00, pack: 3.50, margin: 35 },
    { id: 'c2', name: 'Suporte Parede p/ Vassoura e Rodo 3D (Articulado s/ Mola)', filId: 'petg_preto', weight: 35, hours: 1, mins: 10, labor: 8, extras: 0.50, pack: 3.50, margin: 35 },
    { id: 'c3', name: 'Kit 2 Suporte Vassoura/Rodo/Aspirador (Trava Mola 3D)', filId: 'petg_preto', weight: 65, hours: 1, mins: 50, labor: 10, extras: 1.00, pack: 3.50, margin: 35 },
    { id: 'c4', name: 'Suporte de Vassoura Triplo de Parede (Trava 3D)', filId: 'petg_preto', weight: 95, hours: 2, mins: 30, labor: 10, extras: 1.50, pack: 3.50, margin: 35 },
    { id: 'c5', name: 'Suporte Gamer de Mesa — 2 Controles + 1 Headset (Preto)', filId: 'pla_preto', weight: 110, hours: 3, mins: 0, labor: 10, extras: 0, pack: 3.50, margin: 35 },
    { id: 'c6', name: 'Suporte Gamer 2 em 1 — Headset + 1 Controle (Esguio)', filId: 'pla_branco', weight: 80, hours: 2, mins: 15, labor: 10, extras: 0, pack: 3.50, margin: 35 },
    { id: 'c7', name: 'Suporte 3D em Arco — 2 Controles + Fone de Ouvido', filId: 'pla_branco', weight: 125, hours: 3, mins: 20, labor: 10, extras: 0, pack: 3.50, margin: 35 },
    { id: 'c8', name: 'Kit 4 Suporte Universal de Parede p/ Controle Gamer', filId: 'pla_branco', weight: 85, hours: 2, mins: 15, labor: 10, extras: 1.50, pack: 3.50, margin: 35 },
    { id: 'c9', name: 'Suporte de Tomada Amazon Alexa Echo Dot 3 (Fio Oculto)', filId: 'pla_preto', weight: 45, hours: 1, mins: 30, labor: 8, extras: 0, pack: 3.50, margin: 35 },
    { id: 'c10', name: 'Suporte de Celular de Mesa Minimalista 3D', filId: 'pla_branco', weight: 35, hours: 1, mins: 10, labor: 8, extras: 0, pack: 3.50, margin: 35 },
    {
      id: 'c11', name: 'Kit 2 Chaveiros Dragões 3D Articulados (Preto e Branco AMS)',
      filId: 'pla_preto', weight: 35,
      filaments: [{ filId: 'pla_preto', weight: 20 }, { filId: 'pla_branco', weight: 15 }],
      hours: 1, mins: 45, labor: 10, extras: 1.50, pack: 3.50, margin: 35
    },
    { id: 'c12', name: 'Régua Molde 4 Lados Brochurão 1º Ano (Lombada 2cm / Bordas 1,2cm)', filId: 'pla_branco', weight: 55, hours: 1, mins: 20, labor: 8, extras: 0, pack: 3.50, margin: 35 }
  ],
  sales: [],
  internalUses: [],
  orders: [],
  expenses: [],
  consumptionLog: [],
  maintenance: {} // { taskId: lastDoneHours }
};

const FALLBACK_FILAMENT = {
  id: '__empty__',
  name: 'Sem filamento (cadastre no Estoque)',
  type: 'PLA',
  watts: 100,
  priceKg: 74.90,
  totalGrams: 1000,
  leftGrams: 0,
  color: '#94A3B8'
};

function getDefaultFilament() {
  return (state && Array.isArray(state.filaments) && state.filaments[0]) || FALLBACK_FILAMENT;
}

let customImages = loadCustomImages();
let state = loadState();
let activeSaleProductId = null;
let activeConsumeFilId = null;
let editingProductId = null;
let calcFilamentRows = [{ filId: getDefaultFilament().id, weight: 45 }];
let kitItems = [];

// =========================================================================
// BRANDING, THEME & VERSION UI
// =========================================================================
function initBranding() {
  updateThemeButton();
  initVersionUI();
  initSidebarState();
  updateFontScaleUI();
}

function updateThemeButton() {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const btn = document.getElementById('btnThemeToggle');
  if (btn) btn.textContent = isDark ? '☀️' : '🌙';
}

function toggleTheme() {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  if (isDark) {
    document.documentElement.removeAttribute('data-theme');
    localStorage.setItem('meu_mundo_3d_theme', 'light');
  } else {
    document.documentElement.setAttribute('data-theme', 'dark');
    localStorage.setItem('meu_mundo_3d_theme', 'dark');
  }
  updateThemeButton();
}

// =========================================================================
// COLLAPSIBLE SIDEBAR & FONT SIZE CONTROLS
// =========================================================================
function initSidebarState() {
  const sidebar = document.getElementById('appSidebar');
  if (!sidebar) return;
  const saved = localStorage.getItem('meu_mundo_3d_sidebar');
  if (saved === 'collapsed') {
    sidebar.classList.add('sidebar-collapsed');
  }
}

function toggleSidebar() {
  const sidebar = document.getElementById('appSidebar');
  const backdrop = document.getElementById('sidebarBackdrop');
  if (!sidebar) return;

  if (window.innerWidth < 1024) {
    // Mobile / tablet slide-in drawer
    const isOpen = !sidebar.classList.contains('-translate-x-full');
    if (isOpen) {
      closeMobileSidebar();
    } else {
      sidebar.classList.remove('-translate-x-full');
      if (backdrop) backdrop.classList.remove('hidden');
    }
  } else {
    // Desktop expand / collapse to icon rail
    const collapsed = sidebar.classList.toggle('sidebar-collapsed');
    localStorage.setItem('meu_mundo_3d_sidebar', collapsed ? 'collapsed' : 'expanded');
  }
}

function closeMobileSidebar() {
  const sidebar = document.getElementById('appSidebar');
  const backdrop = document.getElementById('sidebarBackdrop');
  if (sidebar && window.innerWidth < 1024) {
    sidebar.classList.add('-translate-x-full');
  }
  if (backdrop) backdrop.classList.add('hidden');
}

const FONT_LABELS = { normal: 'Normal', large: 'Grande', xlarge: 'Extra' };

function updateFontScaleUI() {
  const current = document.documentElement.getAttribute('data-font') || 'large';
  const lbl = document.getElementById('fontScaleLabel');
  if (lbl) lbl.textContent = FONT_LABELS[current] || 'Grande';

  const map = { normal: 'btnFontNormal', large: 'btnFontLarge', xlarge: 'btnFontXlarge' };
  Object.entries(map).forEach(([key, id]) => {
    const btn = document.getElementById(id);
    if (!btn) return;
    if (key === current) {
      btn.className = 'py-1 rounded-lg text-xs font-bold bg-[var(--primary)] text-[var(--primary-foreground)] border border-[var(--primary)] cursor-pointer';
    } else {
      btn.className = 'py-1 rounded-lg text-xs font-bold bg-[var(--card)] text-[var(--foreground)] border border-[var(--border)] hover:border-[var(--primary)] cursor-pointer';
    }
  });
}

function setFontScale(scale) {
  const valid = ['normal', 'large', 'xlarge'].includes(scale) ? scale : 'large';
  document.documentElement.setAttribute('data-font', valid);
  localStorage.setItem('meu_mundo_3d_font_scale', valid);
  updateFontScaleUI();
  toast(`Tamanho da letra: ${FONT_LABELS[valid]}`);
}

function cycleFontScale() {
  const order = ['normal', 'large', 'xlarge'];
  const current = document.documentElement.getAttribute('data-font') || 'large';
  const next = order[(order.indexOf(current) + 1) % order.length];
  setFontScale(next);
}

function initVersionUI() {
  ['appVersionBadge', 'appVersionFooter', 'vmCurrentBadge'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.textContent = APP_VERSION;
  });
}

function renderVersionHistory() {
  const list = document.getElementById('versionHistoryList');
  if (!list) return;
  list.innerHTML = VERSION_HISTORY.map((entry) => `
    <div class="p-3.5 rounded-xl border ${entry.current ? 'border-[var(--primary)]/40 bg-[var(--secondary)]/45' : 'border-[var(--border)] bg-[var(--card)]'} space-y-2">
      <div class="flex items-center justify-between gap-2 flex-wrap">
        <div class="flex items-center gap-2">
          <span class="text-xs font-extrabold px-2 py-0.5 rounded-full tabular-nums ${entry.current ? 'bg-[var(--primary)] text-[var(--primary-foreground)]' : 'bg-[var(--secondary)] text-[var(--primary)]'}">${entry.version}</span>
          <span class="text-xs font-bold text-[var(--foreground)]">${entry.title}</span>
          ${entry.current ? '<span class="text-[10px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded-md bg-[var(--success)]/15 text-[var(--success)]">Atual</span>' : ''}
        </div>
        <span class="text-[11px] text-[var(--muted-foreground)] tabular-nums">${entry.date}</span>
      </div>
      <ul class="space-y-1.5 pl-4 list-disc text-xs text-[var(--muted-foreground)]">
        ${entry.changes.map((c) => `<li>${c}</li>`).join('')}
      </ul>
    </div>
  `).join('');
}

function openVersionModal() {
  renderVersionHistory();
  document.getElementById('versionModal').classList.remove('hidden');
}
function closeVersionModal() {
  document.getElementById('versionModal').classList.add('hidden');
}

// =========================================================================
// STATE PERSISTENCE & IMAGE SEPARATION (FIRESTORE 1MB PROTECTION)
// =========================================================================
function loadCustomImages() {
  try {
    return JSON.parse(localStorage.getItem(IMAGES_STORAGE_KEY) || '{}');
  } catch {
    return {};
  }
}

function saveCustomImages() {
  try {
    localStorage.setItem(IMAGES_STORAGE_KEY, JSON.stringify(customImages));
  } catch (e) {
    console.warn('Local image cache full:', e);
  }
}

function normalizeState(raw) {
  const base = structuredClone(DEFAULT_STATE);
  const merged = {
    ...base,
    ...raw,
    config: { ...base.config, ...(raw && raw.config ? raw.config : {}) },
    filaments: Array.isArray(raw && raw.filaments) ? raw.filaments : base.filaments,
    catalog: Array.isArray(raw && raw.catalog) ? raw.catalog : base.catalog,
    sales: Array.isArray(raw && raw.sales) ? raw.sales : [],
    orders: Array.isArray(raw && raw.orders) ? raw.orders : [],
    customers: Array.isArray(raw && raw.customers) ? raw.customers : [],
    expenses: Array.isArray(raw && raw.expenses) ? raw.expenses : [],
    consumptionLog: Array.isArray(raw && raw.consumptionLog) ? raw.consumptionLog : [],
    maintenance: raw && raw.maintenance ? raw.maintenance : {},
    team: Array.isArray(raw && raw.team) ? raw.team : [],
    timeEntries: Array.isArray(raw && raw.timeEntries) ? raw.timeEntries : [],
    auditLogs: Array.isArray(raw && raw.auditLogs) ? raw.auditLogs : [],
    tasks: Array.isArray(raw && raw.tasks) ? raw.tasks : []
  };

  // Migrate any legacy inline base64 images out of catalog into customImages map
  let migratedImg = false;
  merged.catalog = merged.catalog.map((p) => {
    if (p.image && p.image.startsWith('data:')) {
      customImages[p.id] = p.image;
      migratedImg = true;
      const { image, ...rest } = p;
      return rest;
    }
    return p;
  });
  if (migratedImg) saveCustomImages();
  return merged;
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return normalizeState(JSON.parse(raw));
    const prevRaw = localStorage.getItem('meu_mundo_3d_state_v1');
    if (prevRaw) return normalizeState(JSON.parse(prevRaw));
  } catch (e) {
    console.warn('State load fallback:', e);
  }
  return structuredClone(DEFAULT_STATE);
}

function persist() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  if (window._saveStateToCloud) window._saveStateToCloud(state);
}
window._persistAppState = persist;

window._applyCloudState = function (cloudData) {
  if (!cloudData) return;
  const prevTasks = Array.isArray(state && state.tasks) ? state.tasks : [];
  const prevTeam = Array.isArray(state && state.team) ? state.team : [];
  const prevTime = Array.isArray(state && state.timeEntries) ? state.timeEntries : [];
  const next = normalizeState(cloudData);
  // Proteção: nunca apagar tarefas/equipe/ponto locais se o snapshot da nuvem veio de uma versão antiga sem esses campos
  if ((!Array.isArray(cloudData.tasks) || cloudData.tasks.length === 0) && prevTasks.length > 0) {
    next.tasks = prevTasks;
  }
  if ((!Array.isArray(cloudData.team) || cloudData.team.length === 0) && prevTeam.length > 0) {
    next.team = prevTeam;
  }
  if ((!Array.isArray(cloudData.timeEntries) || cloudData.timeEntries.length === 0) && prevTime.length > 0) {
    next.timeEntries = prevTime;
  }
  state = next;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  renderAll();
};

window._getAppState = function () { return state; };

window._mergeCloudImages = function (map) {
  if (!map) return;
  customImages = { ...customImages, ...map };
  saveCustomImages();
  renderCatalogAndSales();
};

function handleAuthButton() {
  if (window._isSignedIn) {
    if (window.firebaseLogout) window.firebaseLogout();
  } else {
    document.getElementById('authGate').classList.remove('hidden');
  }
}

// =========================================================================
// HELPERS & FORMATTING
// =========================================================================
function brl(v) {
  return (v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function pct(v) {
  return (v * 100).toFixed(1).replace('.', ',') + '%';
}

function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => el.classList.add('hidden'), 2800);
}
window.toast = toast;

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function parseBrDate(dateStr, ts) {
  if (ts) return new Date(ts);
  if (!dateStr) return new Date();
  if (/^\d{4}-\d{2}-\d{2}/.test(dateStr)) return new Date(dateStr + 'T12:00:00');
  const m = String(dateStr).match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (m) return new Date(parseInt(m[3], 10), parseInt(m[2], 10) - 1, parseInt(m[1], 10), 12, 0, 0);
  return new Date();
}

function getKwhRate() {
  return state.config.kwhQty > 0 ? state.config.kwhTotal / state.config.kwhQty : 1.18;
}

function getDepRate() {
  return state.config.printerLife > 0 ? state.config.printerVal / state.config.printerLife : 1.09;
}

function getFilament(id) {
  return state.filaments.find((f) => f.id === id) || getDefaultFilament();
}

function getProductFilaments(item) {
  const defId = getDefaultFilament().id;
  if (Array.isArray(item.filaments) && item.filaments.length > 0) {
    return item.filaments
      .filter((x) => (Number(x.weight) || 0) > 0)
      .map((x) => ({ filId: x.filId || defId, weight: Number(x.weight) || 0 }));
  }
  return [{ filId: item.filId || defId, weight: Number(item.weight) || 0 }];
}

function getProductTotalWeight(item) {
  return getProductFilaments(item).reduce((sum, x) => sum + x.weight, 0);
}

function getProductImage(p) {
  if (p && Array.isArray(p.gallery) && p.gallery.length > 0 && p.gallery[0] && p.gallery[0].url) {
    return p.gallery[0].url;
  }
  return customImages[p.id] || p.image || (window.DEFAULT_IMAGES && window.DEFAULT_IMAGES[p.id]) || '';
}

function toPsychologicalPrice(price) {
  if (!Number.isFinite(price) || price <= 0) return 0;
  // Round up to nearest X4.90 or X9.90 or X.90 depending on magnitude
  const ceilInt = Math.ceil(price);
  if (price < 20) return Math.max(price, ceilInt - 0.10);
  const mod5 = Math.ceil((price + 0.11) / 5) * 5 - 0.10;
  return mod5;
}

function computeCosts(item) {
  const fils = getProductFilaments(item);
  const totalHours = (Number(item.hours) || 0) + (Number(item.mins) || 0) / 60;
  let filCost = 0;
  let weightedWatts = 0;
  let totalWeight = 0;

  for (const fItem of fils) {
    const fil = getFilament(fItem.filId);
    const w = Number(fItem.weight) || 0;
    filCost += w * (fil.priceKg / 1000) * (1 + state.config.failRate / 100);
    weightedWatts += fil.watts * w;
    totalWeight += w;
  }

  const avgWatts = totalWeight > 0 ? weightedWatts / totalWeight : (getFilament(item.filId).watts || 100);
  const energyMarginPct = state.config.energyMarginPct !== undefined && state.config.energyMarginPct !== null
    ? Math.max(0, Number(state.config.energyMarginPct) || 0)
    : 30;
  const energyCost = totalHours * (avgWatts / 1000) * getKwhRate() * (1 + energyMarginPct / 100);
  const machineCost = totalHours * (getDepRate() + state.config.maintPerHour);
  const laborCost = ((Number(item.labor) || 0) / 60) * state.config.laborRate;
  const packExtras = (Number(item.extras) || 0) + (Number(item.pack) || 0);
  const total = filCost + energyCost + machineCost + laborCost + packExtras;
  return { filCost, energyCost, machineCost, laborCost, packExtras, total, totalHours, totalWeight };
}

function computeChannelPrice(costTotal, channel, marginPct, opts = {}) {
  const couponPct = Number(opts.couponPct) || 0;
  const applyPsych = Boolean(opts.psychPrice);
  const applyMlFreeShip = Boolean(opts.mlFreeShip);
  const isMl = channel.id && channel.id.startsWith('ml_');
  const mlShipCost = Number(state.config.mlFreeShipCost) || 19.90;

  const denom = 1 - (channel.comm / 100) - (couponPct / 100) - (state.config.taxRate / 100) - (marginPct / 100);
  if (denom <= 0.02) return { price: 0, fees: 0, profit: 0, margin: 0, valid: false, mlFreeShipApplied: false };

  let price = (costTotal + channel.fixed) / denom;
  let mlFreeShipApplied = false;

  // If Mercado Livre >= R$ 79, fixed fee is replaced by seller-paid free shipping
  if (isMl && applyMlFreeShip && price >= 79) {
    price = (costTotal + mlShipCost) / denom;
    mlFreeShipApplied = true;
  }

  if (applyPsych) {
    price = toPsychologicalPrice(price);
    if (isMl && applyMlFreeShip && price >= 79) mlFreeShipApplied = true;
  }

  const fixedFee = mlFreeShipApplied ? mlShipCost : channel.fixed;
  const fees = price * ((channel.comm + couponPct) / 100) + fixedFee;
  const tax = price * (state.config.taxRate / 100);
  const profit = price - fees - tax - costTotal;
  const margin = price > 0 ? (profit / price) * 100 : 0;

  return { price, fees, tax, profit, margin, valid: true, mlFreeShipApplied };
}

function computeTotalPrinterHours() {
  const base = Number(state.config.basePrinterHours) || 0;
  const fromSales = state.sales.reduce((sum, s) => sum + (Number(s.printHours) || 0), 0);
  const fromInternal = (Array.isArray(state.internalUses) ? state.internalUses : []).reduce((sum, u) => sum + (Number(u.printHours) || 0), 0);
  const fromBridge = Number(state.printerAutoHours) || 0;
  return base + fromSales + fromInternal + fromBridge;
}

// =========================================================================
// NAVIGATION
// =========================================================================
const TAB_TITLES = {
  dashboard: 'Painel',
  calculadora: 'Calculadora 3D',
  catalogo: 'Catálogo & Vendas',
  producao: 'Fila de Produção',
  clientes: 'Clientes & Relacionamento',
  tarefas: 'Tarefas da Equipe',
  cracha: 'Crachá 3DEMIX',
  equipe: 'Equipe, Ponto & Auditoria',
  config: 'Estoque & Configurações'
};

function switchTab(tab) {
  ['dashboard', 'calculadora', 'catalogo', 'producao', 'clientes', 'tarefas', 'cracha', 'equipe', 'config'].forEach((t) => {
    document.getElementById('view-' + t).classList.toggle('hidden', t !== tab);
    const btn = document.getElementById('tab-' + t);
    btn.className = 'sb-nav-btn ' + (t === tab ? 'tab-active' : 'tab-inactive') + ' w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer';
  });
  const titleEl = document.getElementById('topbarTitle');
  if (titleEl) titleEl.textContent = TAB_TITLES[tab] || 'Painel';
  closeMobileSidebar();
  if (tab === 'cracha' && window.initBadgeMaker) window.initBadgeMaker();
  renderAll();
}

function renderAll() {
  document.getElementById('hdrKwh').textContent = brl(getKwhRate()) + '/kWh';
  updateNavProdBadge();
  renderCalcFilamentsUI();
  renderConfigView();
  recalc();
  renderKitBuilder();
  renderCatalogAndSales();
  renderProductionBoard();
  renderCustomersCrm();
  if (typeof renderProspectsList === 'function') renderProspectsList();
  renderDashboard();
  if (window.renderEquipeView) window.renderEquipeView();
  if (window.renderTasksBoard) window.renderTasksBoard();
}

function updateNavProdBadge() {
  const active = state.orders.filter((o) => o.status !== 'enviado').length;
  const badge = document.getElementById('navProdBadge');
  if (!badge) return;
  if (active > 0) {
    badge.textContent = active;
    badge.classList.remove('hidden');
  } else {
    badge.classList.add('hidden');
  }
}

// =========================================================================
// TAB 1: DASHBOARD (PERIOD FILTER, CHANNEL CHART, PAYBACK, MAINTENANCE)
// =========================================================================
function filterByPeriod(items, period) {
  if (period === 'all') return items;
  const now = new Date();
  return items.filter((item) => {
    const d = parseBrDate(item.date, item.ts);
    if (period === 'today') {
      return d.getDate() === now.getDate() && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    }
    if (period === 'month') {
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    }
    if (period === '30d') {
      return (now - d) <= 30 * 86400 * 1000;
    }
    return true;
  });
}

function renderDashboard() {
  const period = (document.getElementById('dashPeriod') && document.getElementById('dashPeriod').value) || 'all';
  const periodSales = filterByPeriod(state.sales, period);
  const periodExpenses = filterByPeriod(state.expenses, period);
  const periodInternalUses = filterByPeriod(Array.isArray(state.internalUses) ? state.internalUses : [], period);

  const allProfit = state.sales.reduce((s, x) => s + x.profit, 0);
  const totalRev = periodSales.reduce((s, x) => s + x.totalRev, 0);
  const totalProfit = periodSales.reduce((s, x) => s + x.profit, 0);
  const totalExpenses = periodExpenses.reduce((s, x) => s + (Number(x.amount) || 0), 0);
  const totalInternalOpCost = periodInternalUses
    .filter((u) => u && isInternalUseCompleted(u) && !u.reimbursed)
    .reduce((s, u) => s + getInternalUseOperationalCost(u), 0);
  const cashflow = totalProfit - totalExpenses - totalInternalOpCost;
  const printerValSafe = Math.max(1, Number(state.config.printerVal) || 1);
  const roiPct = Math.min(100, (allProfit / printerValSafe) * 100);
  const totalStock = state.filaments.reduce((s, f) => s + Math.max(0, f.leftGrams), 0);

  document.getElementById('kpiRoiVal').textContent = brl(allProfit);
  document.getElementById('kpiRoiPct').textContent = roiPct.toFixed(1).replace('.', ',') + '%';
  document.getElementById('kpiRoiBar').style.width = Math.max(0, roiPct) + '%';
  const remaining = Math.max(0, printerValSafe - allProfit);
  document.getElementById('kpiRoiSub').textContent = remaining > 0
    ? `Faltam ${brl(remaining)} para pagar a A1`
    : 'Parabéns! Impressora 100% paga!';

  document.getElementById('kpiRev').textContent = brl(totalRev);
  document.getElementById('kpiOrders').textContent = `${periodSales.length} ${periodSales.length === 1 ? 'venda' : 'vendas'} no período`;
  document.getElementById('kpiProfit').textContent = brl(totalProfit);
  const avgMargin = totalRev > 0 ? totalProfit / totalRev : 0;
  document.getElementById('kpiMargin').textContent = `Margem média: ${pct(avgMargin)}`;

  const cfEl = document.getElementById('kpiCashflow');
  cfEl.textContent = brl(cashflow);
  cfEl.style.color = cashflow >= 0 ? 'var(--success)' : 'var(--error)';
  document.getElementById('kpiExpensesSub').textContent = totalInternalOpCost > 0
    ? `Despesas: ${brl(totalExpenses)} • Uso Interno (Luz+A1): ${brl(totalInternalOpCost)}`
    : `Despesas: ${brl(totalExpenses)}`;

  document.getElementById('kpiStock').textContent = `${Math.round(totalStock).toLocaleString('pt-BR')} g`;
  document.getElementById('kpiStockSub').textContent = `${state.filaments.length} ${state.filaments.length === 1 ? 'rolo ativo' : 'rolos ativos'}`;

  // Monthly Goal & Payback Forecast
  const monthSales = filterByPeriod(state.sales, 'month');
  const monthProfit = monthSales.reduce((s, x) => s + x.profit, 0);
  const goal = Math.max(1, Number(state.config.monthlyGoal) || 1500);
  const goalPct = Math.min(100, (monthProfit / goal) * 100);
  document.getElementById('monthlyProfitVal').textContent = brl(monthProfit);
  document.getElementById('monthlyGoalVal').textContent = brl(goal);
  document.getElementById('monthlyGoalPct').textContent = `${goalPct.toFixed(0)}%`;
  document.getElementById('monthlyGoalBar').style.width = `${Math.max(0, goalPct)}%`;

  const last30Sales = filterByPeriod(state.sales, '30d');
  const last30Profit = last30Sales.reduce((s, x) => s + x.profit, 0);
  const forecastEl = document.getElementById('paybackForecastText');
  if (remaining <= 0) {
    forecastEl.textContent = '🎉 Sua Bambu Lab A1 Combo já está 100% paga! Agora é lucro puro.';
  } else if (last30Profit > 0) {
    const dailyProfit = last30Profit / 30;
    const daysLeft = Math.ceil(remaining / dailyProfit);
    forecastEl.textContent = `No ritmo dos últimos 30 dias (${brl(dailyProfit)}/dia), a A1 se paga em aprox. ${daysLeft} dias.`;
  } else {
    forecastEl.textContent = 'Registre vendas para calcular automaticamente em quantos dias a A1 Combo se paga.';
  }

  // Sales by Channel Chart
  const byCh = {};
  for (const ch of state.config.channels) {
    byCh[ch.id] = { name: ch.name, rev: 0, profit: 0, count: 0 };
  }
  for (const s of periodSales) {
    if (!byCh[s.channelId]) byCh[s.channelId] = { name: s.channelName, rev: 0, profit: 0, count: 0 };
    byCh[s.channelId].rev += s.totalRev;
    byCh[s.channelId].profit += s.profit;
    byCh[s.channelId].count += s.qty;
  }
  const chArr = Object.values(byCh).filter((x) => x.rev > 0).sort((a, b) => b.rev - a.rev);
  const chChart = document.getElementById('dashChannelChart');
  if (chArr.length === 0) {
    chChart.innerHTML = `<p class="text-xs text-[var(--muted-foreground)] py-3">Nenhuma venda registrada neste período ainda.</p>`;
  } else {
    const maxRev = Math.max(1, ...chArr.map((x) => x.rev));
    chChart.innerHTML = chArr.map((x, i) => `
      <div class="space-y-1">
        <div class="flex justify-between text-xs gap-2">
          <span class="font-medium truncate">${escapeHtml(x.name)} <span class="text-[var(--muted-foreground)]">(${x.count} un.)</span></span>
          <span class="tabular-nums shrink-0"><strong>${brl(x.rev)}</strong> <span class="text-[var(--success)] font-semibold">(${brl(x.profit)})</span></span>
        </div>
        <div class="w-full h-2 rounded-full bg-[var(--secondary)] overflow-hidden">
          <div class="h-full rounded-full" style="width:${Math.max(8, (x.rev / maxRev) * 100)}%; background-color: var(--chart-${(i % 5) + 1});"></div>
        </div>
      </div>
    `).join('');
  }

  // Smart Alerts
  const alerts = [];
  const lowFils = state.filaments.filter((f) => f.leftGrams < 200);
  if (lowFils.length > 0) {
    alerts.push({ text: `Estoque baixo (< 200 g): ${lowFils.map((f) => f.name).join(', ')}. Hora de repor!` });
  }
  const shopeeOrders = state.sales.filter((s) => s.channelId === 'shopee').reduce((a, b) => a + b.qty, 0);
  if (shopeeOrders >= 350) {
    alerts.push({ text: `Atenção CPF na Shopee: ${shopeeOrders} itens. Acima de 450 pedidos/90 dias como CPF a taxa sobe +R$ 3,00/item.` });
  }
  const totalHrs = computeTotalPrinterHours();
  const overdueMaint = MAINTENANCE_TASKS.filter((t) => (totalHrs - (state.maintenance[t.id] || 0)) >= t.intervalHours);
  if (overdueMaint.length > 0) {
    alerts.push({ text: `Manutenção pendente na A1 Combo: ${overdueMaint.map((t) => t.title).join(', ')}.` });
  }
  document.getElementById('alertsBox').innerHTML = alerts.map((a) => `
    <div class="px-4 py-3 rounded-2xl border border-[var(--warning)] bg-[var(--card)] text-xs flex items-center gap-2.5">
      <span class="w-5 h-5 rounded-full bg-[var(--warning)] text-white font-bold flex items-center justify-center shrink-0">!</span>
      <span>${escapeHtml(a.text)}</span>
    </div>
  `).join('');

  // Chart: Profit per Machine Hour
  const shopeeCh = state.config.channels.find((c) => c.id === 'shopee') || state.config.channels[0];
  const ranked = state.catalog.map((p) => {
    const c = computeCosts(p);
    const res = computeChannelPrice(c.total, shopeeCh, p.margin);
    const profitPerHr = c.totalHours > 0 ? res.profit / c.totalHours : 0;
    return { name: p.name, profitPerHr };
  }).sort((a, b) => b.profitPerHr - a.profitPerHr);

  const maxHr = Math.max(1, ...ranked.map((r) => r.profitPerHr));
  document.getElementById('chartProfitHour').innerHTML = ranked.slice(0, 6).map((r, i) => `
    <div class="space-y-1.5">
      <div class="flex justify-between text-xs gap-2">
        <span class="truncate font-medium">${escapeHtml(r.name)}</span>
        <span class="font-bold tabular-nums shrink-0 text-[var(--success)]">${brl(r.profitPerHr)}/h</span>
      </div>
      <div class="w-full h-2.5 rounded-full bg-[var(--secondary)] overflow-hidden">
        <div class="h-full rounded-full transition-all" style="width:${Math.max(8, (r.profitPerHr / maxHr) * 100)}%; background-color: var(--chart-${(i % 5) + 1});"></div>
      </div>
    </div>
  `).join('');

  // Stock Bars
  document.getElementById('dashStockBars').innerHTML = state.filaments.map((f) => {
    const ratio = Math.max(0, Math.min(100, (f.leftGrams / Math.max(1, f.totalGrams || 1000)) * 100));
    const low = f.leftGrams < 200;
    return `
      <div class="space-y-1.5">
        <div class="flex items-center justify-between text-xs gap-2">
          <div class="flex items-center gap-2 min-w-0">
            <span class="w-3.5 h-3.5 rounded-full border border-[var(--border)] shrink-0" style="background:${f.color}"></span>
            <span class="truncate font-medium">${escapeHtml(f.name)}</span>
          </div>
          <span class="tabular-nums font-bold shrink-0 ${low ? 'text-[var(--error)]' : ''}">${Math.round(f.leftGrams)} g / ${f.totalGrams} g</span>
        </div>
        <div class="w-full h-2.5 rounded-full bg-[var(--secondary)] overflow-hidden">
          <div class="h-full rounded-full transition-all" style="width:${ratio}%; background-color:${low ? 'var(--error)' : 'var(--primary)'};"></div>
        </div>
      </div>
    `;
  }).join('');

  // A1 Horímetro & Preventive Maintenance
  document.getElementById('a1TotalHoursBadge').textContent = `${totalHrs.toFixed(1).replace('.', ',')} h impressas`;
  document.getElementById('maintenanceGrid').innerHTML = MAINTENANCE_TASKS.map((t) => {
    const lastDone = Number(state.maintenance[t.id]) || 0;
    const elapsed = Math.max(0, totalHrs - lastDone);
    const pctUsed = Math.min(100, (elapsed / t.intervalHours) * 100);
    const due = elapsed >= t.intervalHours;
    return `
      <div class="p-3.5 rounded-2xl border ${due ? 'border-[var(--warning)] bg-[var(--warning)]/5' : 'border-[var(--border)] bg-[var(--background)]'} space-y-2 flex flex-col justify-between">
        <div class="space-y-1">
          <div class="flex items-center justify-between gap-2">
            <span class="text-xs font-bold">${t.title}</span>
            <span class="text-[10px] font-bold px-1.5 py-0.5 rounded-md ${due ? 'bg-[var(--warning)] text-white' : 'bg-[var(--secondary)] text-[var(--primary)]'} tabular-nums">a cada ${t.intervalHours}h</span>
          </div>
          <p class="text-[11px] text-[var(--muted-foreground)]">${t.tip}</p>
        </div>
        <div class="space-y-1.5 pt-1">
          <div class="flex justify-between text-[11px] tabular-nums">
            <span class="${due ? 'text-[var(--warning)] font-bold' : 'text-[var(--muted-foreground)]'}">${due ? 'Manutenção vencida!' : `Faltam ${(t.intervalHours - elapsed).toFixed(1).replace('.', ',')}h`}</span>
            <span class="font-semibold">${elapsed.toFixed(0)}/${t.intervalHours}h</span>
          </div>
          <div class="w-full h-2 rounded-full bg-[var(--secondary)] overflow-hidden">
            <div class="h-full rounded-full" style="width:${pctUsed}%; background-color:${due ? 'var(--warning)' : 'var(--success)'};"></div>
          </div>
          <button onclick="markMaintenanceDone('${t.id}')" class="w-full py-1.5 rounded-lg text-[11px] font-bold bg-[var(--card)] border border-[var(--border)] hover:border-[var(--primary)] cursor-pointer">✓ Marcar como feita</button>
        </div>
      </div>
    `;
  }).join('');
}

function markMaintenanceDone(taskId) {
  state.maintenance[taskId] = computeTotalPrinterHours();
  persist();
  renderDashboard();
  toast('Manutenção registrada e horímetro zerado para este item!');
}

// =========================================================================
// TAB 2: CALCULADORA (AMS MULTI-COLOR, EDIT FIX, GCODE/3MF, PSYCH, BATCH, KITS)
// =========================================================================
function renderCalcFilamentsUI() {
  const container = document.getElementById('calcFilamentsList');
  if (!container) return;
  if (!calcFilamentRows.length) {
    calcFilamentRows = [{ filId: getDefaultFilament().id, weight: 45 }];
  }
  const filOptions = state.filaments.length > 0
    ? state.filaments
    : [FALLBACK_FILAMENT];
  container.innerHTML = calcFilamentRows.map((row, idx) => `
    <div class="flex items-center gap-2">
      <select onchange="updateCalcFilamentRow(${idx}, 'filId', this.value)" class="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg text-xs bg-[var(--card)] border border-[var(--border)] text-[var(--foreground)]">
        ${filOptions.map((f) => `<option value="${f.id}" ${f.id === row.filId ? 'selected' : ''}>${escapeHtml(f.name)} (${brl(f.priceKg)}/kg)</option>`).join('')}
      </select>
      <div class="flex items-center gap-1 shrink-0">
        <input type="number" min="0" step="1" value="${row.weight}" oninput="updateCalcFilamentRow(${idx}, 'weight', this.value)" class="w-16 px-2 py-1.5 rounded-lg text-xs bg-[var(--card)] border border-[var(--border)] text-[var(--foreground)] tabular-nums text-right" />
        <span class="text-[11px] text-[var(--muted-foreground)]">g</span>
      </div>
      ${calcFilamentRows.length > 1 ? `<button type="button" onclick="removeCalcFilamentRow(${idx})" class="text-xs text-[var(--error)] px-1 cursor-pointer" title="Remover cor">✕</button>` : ''}
    </div>
  `).join('');
}

function addCalcFilamentRow(filId, weight) {
  if (calcFilamentRows.length >= 4) {
    toast('O AMS Lite suporta até 4 cores simultâneas.');
    return;
  }
  const nextFil = filId || (state.filaments[calcFilamentRows.length] || getDefaultFilament()).id;
  calcFilamentRows.push({ filId: nextFil, weight: weight !== undefined ? weight : 15 });
  renderCalcFilamentsUI();
  recalc();
}

function removeCalcFilamentRow(idx) {
  if (calcFilamentRows.length <= 1) return;
  calcFilamentRows.splice(idx, 1);
  renderCalcFilamentsUI();
  recalc();
}

function updateCalcFilamentRow(idx, field, val) {
  if (!calcFilamentRows[idx]) return;
  calcFilamentRows[idx][field] = field === 'weight' ? (parseFloat(val) || 0) : val;
  recalc();
}

function getCalcItem() {
  const defId = getDefaultFilament().id;
  const validRows = calcFilamentRows.map((r) => ({
    filId: state.filaments.some((f) => f.id === r.filId) ? r.filId : defId,
    weight: Number(r.weight) || 0
  }));
  const totalWeight = validRows.reduce((s, r) => s + r.weight, 0);
  const showVitEl = document.getElementById('cShowVitrine');
  const featEl = document.getElementById('cFeatured');
  const compEl = document.getElementById('cComparePrice');
  const catEl = document.getElementById('cCategory');
  const rawCat = catEl ? catEl.value : 'auto';
  const localPathEl = document.getElementById('cLocalFilePath');
  const localFilePath = localPathEl ? localPathEl.value.trim() : '';
  const item = {
    name: document.getElementById('cName').value.trim() || 'Peça sem nome',
    filId: validRows[0].filId,
    weight: totalWeight,
    filaments: validRows,
    hours: parseFloat(document.getElementById('cHours').value) || 0,
    mins: parseFloat(document.getElementById('cMins').value) || 0,
    labor: parseFloat(document.getElementById('cLabor').value) || 0,
    extras: parseFloat(document.getElementById('cExtras').value) || 0,
    pack: parseFloat(document.getElementById('cPack').value) || 0,
    margin: parseFloat(document.getElementById('cMargin').value) || 35,
    hiddenFromVitrine: showVitEl ? !showVitEl.checked : false,
    featured: featEl ? Boolean(featEl.checked) : false,
    comparePrice: compEl ? (parseFloat(compEl.value) || 0) : 0
  };
  if (rawCat !== 'auto' && isManualCategoryValid(rawCat)) {
    item.category = normalizePanelCategoryId(rawCat);
  }
  if (localFilePath) {
    item.localFilePath = localFilePath;
  }
  return item;
}

const DEFAULT_LOCAL_PROJECTS_DIR = 'C:\\Users\\651502\\OneDrive\\3DEMIX\\PROJETOS\\Arquivos';

function getLocalProjectsBaseDir() {
  const configured = state && state.config && state.config.localProjectsDir;
  return String(configured || DEFAULT_LOCAL_PROJECTS_DIR).trim().replace(/[\\/]+$/, '');
}

function suggestLocalFilePath(fileName, categoryId) {
  const cleanFile = String(fileName || '').trim();
  if (!cleanFile) return '';
  const found = getPanelCategories().find((c) => c.id === categoryId);
  const folder = found ? found.rotulo : 'Casa e organização';
  return `${getLocalProjectsBaseDir()}\\${folder}\\${cleanFile}`;
}

function openLocalPrintFile(prodIdOrPath) {
  const prod = state.catalog.find((x) => x.id === prodIdOrPath);
  const filePath = String(prod ? (prod.localFilePath || '') : (prodIdOrPath || '')).trim();
  if (!filePath) {
    toast('Este produto ainda não tem o caminho do arquivo no PC. Edite na Calculadora e preencha "Caminho do arquivo no PC".');
    return;
  }
  window.location.assign(`3demix-open://?path=${encodeURIComponent(filePath)}`);
  toast('Abrindo arquivo no Bambu Studio...');
}

function openLocalPrintFileFromCalc() {
  const el = document.getElementById('cLocalFilePath');
  const filePath = el ? el.value.trim() : '';
  if (!filePath) {
    toast('Preencha o caminho do arquivo .3mf/.gcode no PC primeiro.');
    return;
  }
  openLocalPrintFile(filePath);
}

function downloadWindowsOpenerBat() {
  const psLines = [
    'param([string]$Uri = "")',
    'Add-Type -AssemblyName System.Windows.Forms',
    'function Show-Erro([string]$m){ [System.Windows.Forms.MessageBox]::Show($m,"3DEMIX - Abrir Arquivo 3D","OK","Warning") | Out-Null }',
    'if ([string]::IsNullOrWhiteSpace($Uri)) { Show-Erro "Nenhum arquivo informado."; exit 1 }',
    '$raw = if ($Uri -match "[?&]path=([^&]+)") { [System.Uri]::UnescapeDataString($matches[1]) } else { [System.Uri]::UnescapeDataString(($Uri -replace "^3demix-open:///?","")) }',
    '$filePath = ($raw -replace "/","\\").Trim().Trim(\'"\')',
    '$ext = [System.IO.Path]::GetExtension($filePath).ToLowerInvariant()',
    'if (@(".3mf",".stl",".obj",".step",".stp",".gcode",".bgcode") -notcontains $ext) { Show-Erro "Extensao nao permitida: $ext"; exit 1 }',
    'if (-not (Test-Path -LiteralPath $filePath -PathType Leaf) -and $filePath -match "\\\\OneDrive\\\\(.+)$") {',
    '  $rel = $matches[1]',
    '  $cands = @($env:OneDrive,$env:OneDriveConsumer,$env:OneDriveCommercial,(Join-Path $env:USERPROFILE "OneDrive")) | Where-Object { $_ } | Select-Object -Unique',
    '  foreach ($r in $cands) { $t = Join-Path $r $rel; if (Test-Path -LiteralPath $t -PathType Leaf) { $filePath = $t; break } }',
    '}',
    'if (-not (Test-Path -LiteralPath $filePath -PathType Leaf)) { Show-Erro "Arquivo nao encontrado:`n`n$filePath`n`nConfira se o OneDrive sincronizou."; exit 1 }',
    'Start-Process -FilePath $filePath',
  ];
  const psB64 = btoa(unescape(encodeURIComponent(psLines.join('\r\n'))));
  const bat = [
    '@echo off',
    'chcp 65001 >nul',
    'title 3DEMIX - Ativar Abrir Arquivos 3D',
    'powershell -NoProfile -ExecutionPolicy Bypass -Command "' +
      '$dir = Join-Path $env:LOCALAPPDATA \'3DEMIX\'; ' +
      'New-Item -Path $dir -Force | Out-Null; ' +
      '$ps = Join-Path $dir \'abrir-arquivo-3d.ps1\'; ' +
      '[System.IO.File]::WriteAllText($ps, [System.Text.Encoding]::UTF8.GetString([System.Convert]::FromBase64String(\'' + psB64 + '\')), [System.Text.Encoding]::UTF8); ' +
      '$base = \'HKCU:\\Software\\Classes\\3demix-open\'; ' +
      'New-Item -Path $base -Force | Out-Null; ' +
      'Set-ItemProperty -Path $base -Name \'(Default)\' -Value \'URL:3DEMIX Abrir Arquivo 3D\'; ' +
      'New-ItemProperty -Path $base -Name \'URL Protocol\' -Value \'\' -PropertyType String -Force | Out-Null; ' +
      '$cmdKey = Join-Path $base \'shell\\open\\command\'; ' +
      'New-Item -Path $cmdKey -Force | Out-Null; ' +
      'Set-ItemProperty -Path $cmdKey -Name \'(Default)\' -Value (\'powershell.exe -NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File \\"\' + $ps + \'\\" \\"%%1\\"\'); ' +
      'Write-Host \'Pronto! Ativado neste PC.\' -ForegroundColor Green"',
    'echo.',
    'echo Pronto! Pode fechar esta janela e clicar no botao de pasta no Painel 3DEMIX.',
    'pause',
  ].join('\r\n');
  const blob = new Blob([bat], { type: 'application/x-bat;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'Ativar_Abrir_3D_3DEMIX.bat';
  a.click();
  URL.revokeObjectURL(url);
  toast('Ativador baixado! Dê dois cliques nele no PC da sua casa (1 única vez).');
}

function recalc() {
  if (typeof syncCalcCategoryUI === 'function') syncCalcCategoryUI();
  const item = getCalcItem();
  document.getElementById('cMarginLabel').textContent = item.margin + '%';
  document.getElementById('cTotalWeightLabel').textContent = `${Math.round(item.weight * 10) / 10} g`;
  const c = computeCosts(item);
  document.getElementById('outTotalCost').textContent = brl(c.total);

  const psychPrice = document.getElementById('cPsychPrice').checked;
  const couponPct = parseFloat(document.getElementById('cCouponPct').value) || 0;
  const mlFreeShip = document.getElementById('cMlFreeShip').checked;

  const parts = [
    { label: 'Filamento(s) (+margem falha)', val: c.filCost, color: 'var(--chart-1)' },
    { label: 'Energia CEMIG', val: c.energyCost, color: 'var(--chart-2)' },
    { label: 'Depreciação + Manutenção', val: c.machineCost, color: 'var(--chart-3)' },
    { label: 'Seu Tempo (Mão de Obra)', val: c.laborCost, color: 'var(--chart-4)' },
    { label: 'Embalagem + Extras', val: c.packExtras, color: 'var(--chart-5)' }
  ];

  const svg = document.getElementById('costDonut');
  const r = 64, cx = 88, cy = 88, circ = 2 * Math.PI * r;
  let offset = 0;
  const circles = parts.map((p) => {
    const frac = c.total > 0 ? p.val / c.total : 0;
    const len = frac * circ;
    const seg = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="transparent" stroke="${p.color}" stroke-width="22" stroke-dasharray="${len} ${circ - len}" stroke-dashoffset="${-offset}" transform="rotate(-90 ${cx} ${cy})" />`;
    offset += len;
    return seg;
  }).join('');
  svg.innerHTML = `
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="transparent" stroke="var(--secondary)" stroke-width="22" />
    ${circles}
    <text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="12" fill="var(--muted-foreground)">Custo</text>
    <text x="${cx}" y="${cy + 14}" text-anchor="middle" font-size="14" font-weight="800" fill="var(--foreground)">${brl(c.total)}</text>
  `;

  document.getElementById('costBreakdownList').innerHTML = parts.map((p) => {
    const share = c.total > 0 ? (p.val / c.total) * 100 : 0;
    return `
      <div class="flex items-center justify-between text-xs p-2 rounded-xl bg-[var(--background)] border border-[var(--border)]">
        <div class="flex items-center gap-2">
          <span class="w-3 h-3 rounded-full shrink-0" style="background:${p.color}"></span>
          <span class="font-medium">${p.label}</span>
        </div>
        <div class="tabular-nums">
          <span class="font-bold">${brl(p.val)}</span>
          <span class="text-[var(--muted-foreground)] ml-1">(${share.toFixed(0)}%)</span>
        </div>
      </div>
    `;
  }).join('');

  document.getElementById('calcChannelsBody').innerHTML = state.config.channels.map((ch) => {
    const res = computeChannelPrice(c.total, ch, item.margin, { psychPrice, couponPct, mlFreeShip });
    const perHr = c.totalHours > 0 ? res.profit / c.totalHours : 0;
    const roiUnits = res.profit > 0 ? Math.ceil(state.config.printerVal / res.profit) : '—';
    const mlWarn = res.mlFreeShipApplied
      ? ' <span class="text-[var(--warning)] font-semibold" title="Frete grátis ML aplicado">🚚 Frete ML</span>'
      : (ch.id.startsWith('ml_') && res.price >= 79 ? ' <span class="text-[var(--warning)] font-semibold">⚠ ≥R$79</span>' : '');
    return `
      <tr>
        <td class="py-2.5 pr-3 font-semibold">${escapeHtml(ch.name)}${mlWarn}</td>
        <td class="py-2.5 px-3 text-right font-extrabold text-[var(--primary)]">${res.valid ? brl(res.price) : 'Inviável'}</td>
        <td class="py-2.5 px-3 text-right text-[var(--muted-foreground)]">${res.valid ? brl(res.fees) : '—'}</td>
        <td class="py-2.5 px-3 text-right font-bold text-[var(--success)]">${res.valid ? brl(res.profit) : '—'}</td>
        <td class="py-2.5 px-3 text-right font-semibold">${res.valid ? res.margin.toFixed(1).replace('.', ',') + '%' : '—'}</td>
        <td class="py-2.5 px-3 text-right">${res.valid ? brl(perHr) + '/h' : '—'}</td>
        <td class="py-2.5 pl-3 text-right font-semibold">${roiUnits} un.</td>
      </tr>
    `;
  }).join('');

  // Competitor Price Simulator (respecting coupon & ML free ship)
  const manualPrice = parseFloat(document.getElementById('cManualPrice').value) || 0;
  const mlShipCost = Number(state.config.mlFreeShipCost) || 19.90;
  document.getElementById('manualSimGrid').innerHTML = state.config.channels.map((ch) => {
    const isMlFree = ch.id.startsWith('ml_') && mlFreeShip && manualPrice >= 79;
    const fixedFee = isMlFree ? mlShipCost : ch.fixed;
    const fees = manualPrice * ((ch.comm + couponPct) / 100) + fixedFee;
    const tax = manualPrice * (state.config.taxRate / 100);
    const profit = manualPrice - fees - tax - c.total;
    const m = manualPrice > 0 ? (profit / manualPrice) * 100 : 0;
    const statusColor = profit <= 0 ? 'var(--error)' : (m < 20 ? 'var(--warning)' : 'var(--success)');
    const badgeText = profit <= 0 ? 'Prejuízo' : (m < 20 ? 'Apertado' : 'Saudável');
    return `
      <div class="p-3.5 rounded-2xl border border-[var(--border)] bg-[var(--background)] space-y-1.5">
        <div class="flex items-center justify-between gap-1">
          <span class="text-xs font-semibold truncate">${escapeHtml(ch.name)}</span>
          <span class="text-xs font-bold shrink-0" style="color:${statusColor}">${badgeText}</span>
        </div>
        <div class="text-lg font-extrabold tabular-nums" style="color:${statusColor}">${brl(profit)}</div>
        <div class="text-xs text-[var(--muted-foreground)] tabular-nums">Margem: <strong style="color:${statusColor}">${m.toFixed(1).replace('.', ',')}%</strong>${isMlFree ? ' • 🚚 ML' : ''}</div>
      </div>
    `;
  }).join('');

  // Full Plate / Wholesale Simulator (1, 2, 4, 6, 10 units)
  const pixCh = state.config.channels.find((x) => x.id === 'pix') || state.config.channels[0];
  const batches = [1, 2, 4, 6, 10];
  const baseUnitPix = computeChannelPrice(c.total, pixCh, item.margin, { psychPrice }).price;
  document.getElementById('batchSimBody').innerHTML = batches.map((qty) => {
    // Batching on same plate dilutes setup labor (up to 65%) and packaging (up to 45%)
    const laborFactor = qty === 1 ? 1 : (0.35 + 0.65 / qty);
    const packFactor = qty === 1 ? 1 : (0.55 + 0.45 / qty);
    const unitCost = c.filCost + c.energyCost + c.machineCost + (c.laborCost * laborFactor) + (item.extras || 0) + ((item.pack || 0) * packFactor);
    const res = computeChannelPrice(unitCost, pixCh, item.margin, { psychPrice });
    const discPct = baseUnitPix > 0 ? Math.max(0, ((baseUnitPix - res.price) / baseUnitPix) * 100) : 0;
    return `
      <tr>
        <td class="py-2 pr-2 font-bold">${qty} ${qty === 1 ? 'un.' : 'un.'} ${discPct >= 2 ? `<span class="text-[10px] text-[var(--success)] font-semibold">(-${discPct.toFixed(0)}%)</span>` : ''}</td>
        <td class="py-2 px-2 text-right text-[var(--muted-foreground)]">${brl(unitCost)}</td>
        <td class="py-2 px-2 text-right font-extrabold text-[var(--primary)]">${brl(res.price)}</td>
        <td class="py-2 px-2 text-right font-semibold">${brl(res.price * qty)}</td>
        <td class="py-2 pl-2 text-right font-bold text-[var(--success)]">${brl(res.profit * qty)}</td>
      </tr>
    `;
  }).join('');
}

// =========================================================================
// KIT / COMBO BUILDER
// =========================================================================
function populateKitSelect() {
  const sel = document.getElementById('kitProdSelect');
  if (!sel) return;
  const prev = sel.value;
  sel.innerHTML = state.catalog.map((p) => `<option value="${p.id}">${escapeHtml(p.name)}</option>`).join('');
  if (prev && state.catalog.some((p) => p.id === prev)) sel.value = prev;
}

function addKitItem() {
  const id = document.getElementById('kitProdSelect').value;
  if (!id) return;
  const existing = kitItems.find((k) => k.prodId === id);
  if (existing) existing.qty += 1;
  else kitItems.push({ prodId: id, qty: 1 });
  renderKitBuilder();
}

function removeKitItem(idx) {
  kitItems.splice(idx, 1);
  renderKitBuilder();
}

function renderKitBuilder() {
  populateKitSelect();
  const listEl = document.getElementById('kitItemsList');
  const sumEl = document.getElementById('kitSummaryBox');
  if (!listEl || !sumEl) return;

  if (kitItems.length === 0) {
    listEl.innerHTML = `<p class="text-xs text-[var(--muted-foreground)]">Inclua 2 ou mais peças acima para simular um combo.</p>`;
    sumEl.innerHTML = `<span class="text-[var(--muted-foreground)]">Nenhum item no kit ainda.</span>`;
    return;
  }

  const discPct = Math.min(50, Math.max(0, parseFloat(document.getElementById('kitDiscountPct').value) || 0));
  const pixCh = state.config.channels.find((c) => c.id === 'pix') || state.config.channels[0];
  const shopeeCh = state.config.channels.find((c) => c.id === 'shopee') || state.config.channels[0];

  let totalCost = 0;
  let sumPixNormal = 0;
  let sumShopeeNormal = 0;

  listEl.innerHTML = kitItems.map((k, idx) => {
    const p = state.catalog.find((x) => x.id === k.prodId);
    if (!p) return '';
    const c = computeCosts(p);
    // Shared packaging saves 1 pack per extra unit in kit
    const kitUnitCost = c.total - (idx > 0 ? (p.pack || 0) * 0.6 : 0);
    totalCost += kitUnitCost * k.qty;
    sumPixNormal += computeChannelPrice(c.total, pixCh, p.margin).price * k.qty;
    sumShopeeNormal += computeChannelPrice(c.total, shopeeCh, p.margin).price * k.qty;
    return `
      <div class="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-[var(--background)] border border-[var(--border)] text-xs">
        <span class="truncate"><strong>${k.qty}x</strong> ${escapeHtml(p.name)}</span>
        <button onclick="removeKitItem(${idx})" class="text-[var(--error)] font-bold cursor-pointer shrink-0">✕</button>
      </div>
    `;
  }).join('');

  const kitPix = sumPixNormal * (1 - discPct / 100);
  const kitPixFees = kitPix * ((pixCh.comm || 0) / 100) + (pixCh.fixed || 0);
  const kitPixProfit = kitPix - kitPixFees - (kitPix * state.config.taxRate / 100) - totalCost;
  const kitShopee = sumShopeeNormal * (1 - discPct / 100);
  const kitShopeeFees = kitShopee * (shopeeCh.comm / 100) + shopeeCh.fixed;
  const kitShopeeProfit = kitShopee - kitShopeeFees - (kitShopee * state.config.taxRate / 100) - totalCost;

  sumEl.innerHTML = `
    <div class="flex justify-between"><span>Custo total do kit:</span><strong class="tabular-nums">${brl(totalCost)}</strong></div>
    <div class="flex justify-between"><span>Kit no Pix (-${discPct}%):</span><strong class="tabular-nums text-[var(--primary)]">${brl(kitPix)} <span class="${kitPixProfit > 0 ? 'text-[var(--success)]' : 'text-[var(--error)]'}">(lucro ${brl(kitPixProfit)})</span></strong></div>
    <div class="flex justify-between"><span>Kit na Shopee (-${discPct}%):</span><strong class="tabular-nums">${brl(kitShopee)} <span class="${kitShopeeProfit > 0 ? 'text-[var(--success)]' : 'text-[var(--error)]'}">(lucro ${brl(kitShopeeProfit)})</span></strong></div>
  `;
}

// =========================================================================
// EDIT PRODUCT FIX & SAVE TO CATALOG
// =========================================================================
function updateEditModeUI() {
  const banner = document.getElementById('editModeBanner');
  const saveBtn = document.getElementById('btnSaveCatalog');
  if (editingProductId) {
    const p = state.catalog.find((x) => x.id === editingProductId);
    if (p) {
      document.getElementById('editModeName').textContent = p.name;
      banner.classList.remove('hidden');
      saveBtn.textContent = '✓ Atualizar';
      return;
    }
    editingProductId = null;
  }
  banner.classList.add('hidden');
  saveBtn.textContent = '+ Salvar';
}

let pendingCalcPhotoDataUrl = null;
let pendingCalcGallery = []; // [{ url, path?, size?, isDataUrl? }] — máx 6 fotos
let pendingCalcVideo = null; // { url, path?, size?, name?, file? }
let pendingRemovedStoragePaths = [];
const MAX_PRODUCT_GALLERY_PHOTOS = 6;
const MAX_PRODUCT_VIDEO_BYTES = 20 * 1024 * 1024; // 20 MB

function formatBytesBr(bytes) {
  const n = Math.max(0, Number(bytes) || 0);
  if (n >= 1024 * 1024 * 1024) return (n / (1024 * 1024 * 1024)).toFixed(2).replace('.', ',') + ' GB';
  if (n >= 1024 * 1024) return (n / (1024 * 1024)).toFixed(1).replace('.', ',') + ' MB';
  if (n >= 1024) return Math.round(n / 1024) + ' KB';
  return n + ' B';
}

function setCalcMediaStatus(msg) {
  const el = document.getElementById('cMediaUploadStatus');
  if (!el) return;
  if (msg) {
    el.textContent = msg;
    el.classList.remove('hidden');
  } else {
    el.textContent = '';
    el.classList.add('hidden');
  }
}

function updateCalcPhotoPreviewUI(src) {
  const wrap = document.getElementById('cPhotoPreviewWrap');
  const img = document.getElementById('cPhotoPreview');
  const txt = document.getElementById('cPhotoPreviewText');
  const btn = document.getElementById('btnCalcClearPhoto');
  const galleryList = document.getElementById('cMediaGalleryList');
  const videoWrap = document.getElementById('cVideoPreviewWrap');
  const videoLabel = document.getElementById('cVideoPreviewLabel');
  if (!wrap || !img) return;

  const coverUrl = src || (pendingCalcGallery[0] && pendingCalcGallery[0].url) || '';
  const hasAnyMedia = Boolean(coverUrl || pendingCalcGallery.length > 0 || pendingCalcVideo);

  if (hasAnyMedia) {
    if (coverUrl) {
      img.src = coverUrl;
      img.classList.remove('hidden');
    } else {
      img.src = '';
      img.classList.add('hidden');
    }
    if (txt) {
      const pCount = pendingCalcGallery.length || (coverUrl ? 1 : 0);
      const excess = pCount - MAX_PRODUCT_GALLERY_PHOTOS;
      if (excess > 0) {
        txt.innerHTML = `<span class="text-red-600 dark:text-red-400 font-bold">⚠️ ${pCount} fotos encontradas (máximo ${MAX_PRODUCT_GALLERY_PHOTOS}). Exclua ${excess} foto${excess === 1 ? '' : 's'} clicando no ✕ abaixo antes de salvar.</span>`;
      } else {
        const parts = [];
        if (pCount > 0) parts.push(`${pCount} ${pCount === 1 ? 'foto' : 'fotos'}`);
        if (pendingCalcVideo) parts.push('1 vídeo');
        txt.innerHTML = `${parts.join(' + ')} pronta(s)! Clique em <strong>+ Salvar</strong> para gravar no catálogo e na Vitrine.`;
      }
    }
    wrap.classList.remove('hidden');
    if (btn) btn.classList.remove('hidden');
  } else {
    img.src = '';
    wrap.classList.add('hidden');
    if (btn) btn.classList.add('hidden');
  }

  if (galleryList) {
    if (pendingCalcGallery.length > 0) {
      galleryList.classList.remove('hidden');
      galleryList.innerHTML = pendingCalcGallery.map((g, idx) => {
        const isOver = idx >= MAX_PRODUCT_GALLERY_PHOTOS;
        const borderCls = idx === 0
          ? 'border-[var(--primary)] ring-1 ring-[var(--primary)]'
          : (isOver ? 'border-red-500 ring-1 ring-red-500/60 opacity-85' : 'border-[var(--border)]');
        return `
        <div onmouseenter="showCalcGalleryZoom(${idx}, event)" onmouseleave="hideCalcGalleryZoom()" class="relative group w-16 h-16 rounded-lg overflow-hidden border ${borderCls} bg-white shrink-0">
          <img src="${g.url}" alt="Foto ${idx + 1}" onclick="setCalcCoverPhoto(${idx})" title="${idx === 0 ? 'Foto atual de capa' : 'Clique para definir como foto de capa'}" class="w-full h-full object-contain cursor-pointer" />
          ${idx === 0
            ? '<span class="absolute bottom-0 inset-x-0 bg-[var(--primary)] text-white text-[9px] font-bold text-center leading-tight py-0.5">★ Capa</span>'
            : `<button type="button" onclick="setCalcCoverPhoto(${idx})" title="Definir como capa" class="absolute bottom-0 inset-x-0 bg-black/70 text-white text-[9px] font-bold text-center leading-tight py-0.5 opacity-90 hover:opacity-100 cursor-pointer">Capa</button>`}
          <button type="button" onclick="removeCalcGalleryPhoto(${idx})" title="Remover foto" class="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center leading-none cursor-pointer">✕</button>
        </div>
      `;
      }).join('');
    } else {
      galleryList.innerHTML = '';
      galleryList.classList.add('hidden');
    }
  }

  if (videoWrap && videoLabel) {
    if (pendingCalcVideo) {
      const sizeTxt = pendingCalcVideo.size ? ` (${formatBytesBr(pendingCalcVideo.size)})` : '';
      videoLabel.textContent = `${pendingCalcVideo.name || 'Vídeo da peça'}${sizeTxt}`;
      videoWrap.classList.remove('hidden');
    } else {
      videoWrap.classList.add('hidden');
    }
  }
}

function showImageZoomPreview(url, caption, ev) {
  const box = document.getElementById('calcGalleryZoomPreview');
  const img = document.getElementById('calcGalleryZoomImg');
  const cap = document.getElementById('calcGalleryZoomCaption');
  if (!url || !box || !img) return;

  img.src = url;
  if (cap) cap.textContent = caption || '';

  const rect = ev && ev.currentTarget ? ev.currentTarget.getBoundingClientRect() : null;
  const boxW = 288;
  const boxH = 304;
  const margin = 12;
  let left = rect ? rect.right + margin : 24;
  let top = rect ? rect.top - 40 : 24;

  if (left + boxW > window.innerWidth - margin) {
    left = rect ? Math.max(margin, rect.left - boxW - margin) : margin;
  }
  if (top + boxH > window.innerHeight - margin) {
    top = Math.max(margin, window.innerHeight - boxH - margin);
  }
  if (top < margin) top = margin;

  box.style.left = `${Math.round(left)}px`;
  box.style.top = `${Math.round(top)}px`;
  box.classList.remove('hidden');
}

function showCalcGalleryZoom(idx, ev) {
  const item = pendingCalcGallery[idx];
  if (!item || !item.url) return;
  const sizeTxt = item.size ? ` • ${formatBytesBr(item.size)}` : '';
  const capaTxt = idx === 0 ? ' (★ Capa)' : '';
  showImageZoomPreview(item.url, `Foto ${idx + 1} de ${pendingCalcGallery.length}${capaTxt}${sizeTxt}`, ev);
}

function getOrderProductImage(o) {
  if (!o) return '';
  if (o.prodImage) return o.prodImage;
  const p = state.catalog.find((x) => x.id === o.prodId)
    || state.catalog.find((x) => x.name && o.prodName && x.name.toLowerCase() === String(o.prodName).toLowerCase());
  return p ? getProductImage(p) : '';
}

function showOrderThumbZoom(orderId, ev) {
  const o = state.orders.find((x) => x.id === orderId);
  if (!o) return;
  const url = getOrderProductImage(o);
  if (!url) return;
  showImageZoomPreview(url, `${o.qty}x ${o.prodName || 'Peça 3D'}`, ev);
}

function hideCalcGalleryZoom() {
  const box = document.getElementById('calcGalleryZoomPreview');
  if (box) box.classList.add('hidden');
}

function setCalcCoverPhoto(idx) {
  hideCalcGalleryZoom();
  if (idx <= 0 || idx >= pendingCalcGallery.length) return;
  const [chosen] = pendingCalcGallery.splice(idx, 1);
  pendingCalcGallery.unshift(chosen);
  pendingCalcPhotoDataUrl = chosen.isDataUrl ? chosen.url : null;
  updateCalcPhotoPreviewUI(chosen.url);
}

function removeCalcGalleryPhoto(idx) {
  hideCalcGalleryZoom();
  if (idx < 0 || idx >= pendingCalcGallery.length) return;
  const [removed] = pendingCalcGallery.splice(idx, 1);
  if (removed && removed.path) pendingRemovedStoragePaths.push(removed.path);
  const nextCover = pendingCalcGallery[0] ? pendingCalcGallery[0].url : '';
  pendingCalcPhotoDataUrl = (pendingCalcGallery[0] && pendingCalcGallery[0].isDataUrl) ? pendingCalcGallery[0].url : null;
  updateCalcPhotoPreviewUI(nextCover);
}

function removeCalcVideo() {
  if (pendingCalcVideo && pendingCalcVideo.path) {
    pendingRemovedStoragePaths.push(pendingCalcVideo.path);
  }
  if (pendingCalcVideo && pendingCalcVideo.file && pendingCalcVideo.url && pendingCalcVideo.url.startsWith('blob:')) {
    try { URL.revokeObjectURL(pendingCalcVideo.url); } catch (_) {}
  }
  pendingCalcVideo = null;
  const vInp = document.getElementById('cVideoInput');
  if (vInp) vInp.value = '';
  updateCalcPhotoPreviewUI(pendingCalcGallery[0] ? pendingCalcGallery[0].url : '');
}

async function handleCalcPhotoUpload(ev) {
  const files = Array.from((ev.target && ev.target.files) || []);
  if (files.length === 0) return;

  const remaining = MAX_PRODUCT_GALLERY_PHOTOS - pendingCalcGallery.length;
  if (remaining <= 0) {
    toast(`Limite de ${MAX_PRODUCT_GALLERY_PHOTOS} fotos por peça atingido. Remova alguma para adicionar outra.`);
    ev.target.value = '';
    return;
  }

  const slice = files.slice(0, remaining);
  for (const file of slice) {
    try {
      const rawDataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error('Falha ao ler imagem'));
        reader.readAsDataURL(file);
      });
      const compressed = await compressImageDataUrlToJpeg(rawDataUrl, 960);
      pendingCalcGallery.push({ url: compressed, isDataUrl: true, size: Math.round((compressed.length * 3) / 4) });
    } catch (err) {
      console.warn('Erro ao processar foto:', err);
    }
  }

  if (pendingCalcGallery[0] && pendingCalcGallery[0].isDataUrl) {
    pendingCalcPhotoDataUrl = pendingCalcGallery[0].url;
  }
  updateCalcPhotoPreviewUI(pendingCalcGallery[0] ? pendingCalcGallery[0].url : '');
  ev.target.value = '';
  toast(`${slice.length === 1 ? 'Foto adicionada' : slice.length + ' fotos adicionadas'}! Clique em + Salvar para gravar no catálogo.`);
}

function handleCalcVideoUpload(ev) {
  const file = ev.target && ev.target.files && ev.target.files[0];
  if (!file) return;
  if (!String(file.type || '').startsWith('video/')) {
    toast('Envie um arquivo de vídeo válido (MP4, WebM ou MOV).');
    ev.target.value = '';
    return;
  }
  if (file.size > MAX_PRODUCT_VIDEO_BYTES) {
    toast(`Vídeo muito grande (${formatBytesBr(file.size)}). O limite por vídeo é 20 MB.`);
    ev.target.value = '';
    return;
  }
  if (pendingCalcVideo && pendingCalcVideo.path) {
    pendingRemovedStoragePaths.push(pendingCalcVideo.path);
  }
  pendingCalcVideo = {
    file,
    name: file.name,
    size: file.size,
    url: URL.createObjectURL(file)
  };
  updateCalcPhotoPreviewUI(pendingCalcGallery[0] ? pendingCalcGallery[0].url : '');
  ev.target.value = '';
  toast(`Vídeo "${file.name}" pronto (${formatBytesBr(file.size)})! Clique em + Salvar para enviar.`);
}

function clearCalcPhoto() {
  pendingCalcGallery.forEach((g) => { if (g && g.path) pendingRemovedStoragePaths.push(g.path); });
  if (pendingCalcVideo && pendingCalcVideo.path) pendingRemovedStoragePaths.push(pendingCalcVideo.path);
  pendingCalcPhotoDataUrl = null;
  pendingCalcGallery = [];
  pendingCalcVideo = null;
  const inp = document.getElementById('cPhotoInput');
  if (inp) inp.value = '';
  const vInp = document.getElementById('cVideoInput');
  if (vInp) vInp.value = '';
  setCalcMediaStatus('');
  updateCalcPhotoPreviewUI('');
}

function syncCalcCategoryUI(forceValue) {
  const sel = document.getElementById('cCategory');
  if (!sel) return;
  const nameVal = (document.getElementById('cName')?.value || '').trim();
  const autoId = getAutoProductCategory({ name: nameVal });
  const prev = forceValue !== undefined ? forceValue : (sel.value || 'auto');
  const next = prev !== 'auto' && isManualCategoryValid(prev) ? normalizePanelCategoryId(prev) : 'auto';
  sel.innerHTML = `<option value="auto">🤖 Automático: ${escapeHtml(getPanelCategoryLabel(autoId))}</option>`
    + getPanelCategories().map((cat) => `<option value="${cat.id}">✋ ${escapeHtml(getPanelCategoryLabel(cat.id))}</option>`).join('');
  sel.value = next;
}

function cancelEditMode() {
  editingProductId = null;
  pendingRemovedStoragePaths = [];
  clearCalcPhoto();
  const showVitEl = document.getElementById('cShowVitrine');
  const featEl = document.getElementById('cFeatured');
  const compEl = document.getElementById('cComparePrice');
  if (showVitEl) showVitEl.checked = true;
  if (featEl) featEl.checked = false;
  if (compEl) compEl.value = '';
  const localPathEl = document.getElementById('cLocalFilePath');
  if (localPathEl) localPathEl.value = '';
  syncCalcCategoryUI('auto');
  updateEditModeUI();
}

function loadToCalc(prodId) {
  const p = state.catalog.find((x) => x.id === prodId);
  if (!p) return;
  editingProductId = p.id;
  document.getElementById('cName').value = p.name;
  const localPathEl = document.getElementById('cLocalFilePath');
  if (localPathEl) localPathEl.value = p.localFilePath || '';
  syncCalcCategoryUI(isManualCategoryValid(p.category) ? normalizePanelCategoryId(p.category) : 'auto');
  calcFilamentRows = getProductFilaments(p).map((x) => ({ ...x }));
  renderCalcFilamentsUI();
  document.getElementById('cHours').value = p.hours;
  document.getElementById('cMins').value = p.mins;
  document.getElementById('cLabor').value = p.labor;
  document.getElementById('cExtras').value = p.extras;
  document.getElementById('cPack').value = p.pack;
  document.getElementById('cMargin').value = p.margin;

  const showVitEl = document.getElementById('cShowVitrine');
  const featEl = document.getElementById('cFeatured');
  const compEl = document.getElementById('cComparePrice');
  if (showVitEl) showVitEl.checked = !p.hiddenFromVitrine;
  if (featEl) featEl.checked = Boolean(p.featured);
  if (compEl) compEl.value = p.comparePrice > 0 ? String(p.comparePrice) : '';

  pendingRemovedStoragePaths = [];
  pendingCalcPhotoDataUrl = null;
  if (Array.isArray(p.gallery) && p.gallery.length > 0) {
    pendingCalcGallery = p.gallery.map((g) => ({ ...g }));
  } else {
    const legacyImg = getProductImage(p);
    pendingCalcGallery = legacyImg ? [{ url: legacyImg, isDataUrl: legacyImg.startsWith('data:') }] : [];
  }
  pendingCalcVideo = p.video && p.video.url ? { ...p.video } : null;
  updateCalcPhotoPreviewUI(pendingCalcGallery[0] ? pendingCalcGallery[0].url : '');

  updateEditModeUI();
  switchTab('calculadora');
  toast(`Editando "${p.name}". Ao salvar, o item será atualizado.`);
}

async function saveCalcToCatalog(forceNew) {
  if (pendingCalcGallery.length > MAX_PRODUCT_GALLERY_PHOTOS) {
    const excess = pendingCalcGallery.length - MAX_PRODUCT_GALLERY_PHOTOS;
    toast(`⚠️ Você tem ${pendingCalcGallery.length} fotos selecionadas (máximo ${MAX_PRODUCT_GALLERY_PHOTOS}). Exclua ${excess} foto${excess === 1 ? '' : 's'} no ✕ antes de salvar.`);
    return;
  }
  const item = getCalcItem();
  let targetId = null;
  let existingIdx = -1;

  if (editingProductId && !forceNew) {
    existingIdx = state.catalog.findIndex((p) => p.id === editingProductId);
    if (existingIdx !== -1) {
      targetId = editingProductId;
    }
  }

  const isUpdate = Boolean(targetId);
  if (!targetId) {
    targetId = 'p_' + Date.now();
  }

  // Upload das fotos da galeria e do vídeo para o Firebase Storage (quando autenticado)
  const finalGallery = [];
  let storageWarningShown = false;
  let fallbackCoverDataUrl = null;

  if (pendingCalcGallery.length > 0) {
    const hasNewPhotos = pendingCalcGallery.some((g) => g.isDataUrl);
    if (hasNewPhotos && window._isSignedIn && window._uploadProductMediaToStorage) {
      setCalcMediaStatus(`⏳ Enviando ${pendingCalcGallery.filter((g) => g.isDataUrl).length} foto(s) para a nuvem...`);
    }
    for (const g of pendingCalcGallery) {
      if (g.isDataUrl && window._isSignedIn && window._uploadProductMediaToStorage) {
        const up = await window._uploadProductMediaToStorage(targetId, g.url, 'image');
        if (up && up.ok) {
          finalGallery.push({ url: up.url, path: up.path, size: up.size });
        } else {
          if (!fallbackCoverDataUrl) fallbackCoverDataUrl = await compressImageDataUrlToJpeg(g.url, 380).catch(() => g.url);
          if (up && up.storageNotReady && !storageWarningShown) {
            storageWarningShown = true;
            toast('⚠️ Ative o Firebase Storage no Console (Build → Storage) para salvar múltiplas fotos e vídeos. A foto de capa foi salva no modo básico.');
          }
        }
      } else if (g.url && !g.isDataUrl) {
        finalGallery.push({ url: g.url, path: g.path || '', size: g.size || 0 });
      } else if (g.isDataUrl && !fallbackCoverDataUrl) {
        fallbackCoverDataUrl = await compressImageDataUrlToJpeg(g.url, 380).catch(() => g.url);
      }
    }
  }

  let finalVideo = null;
  if (pendingCalcVideo) {
    if (pendingCalcVideo.file && window._isSignedIn && window._uploadProductMediaToStorage) {
      setCalcMediaStatus(`⏳ Enviando vídeo (${formatBytesBr(pendingCalcVideo.size)}) para a nuvem...`);
      const upVid = await window._uploadProductMediaToStorage(targetId, pendingCalcVideo.file, 'video');
      if (upVid && upVid.ok) {
        finalVideo = { url: upVid.url, path: upVid.path, size: upVid.size, name: pendingCalcVideo.name || upVid.name };
      } else {
        toast('⚠️ ' + ((upVid && upVid.error) || 'Não foi possível enviar o vídeo para o Firebase Storage.'));
      }
    } else if (pendingCalcVideo.url && !pendingCalcVideo.file) {
      finalVideo = {
        url: pendingCalcVideo.url,
        path: pendingCalcVideo.path || '',
        size: pendingCalcVideo.size || 0,
        name: pendingCalcVideo.name || 'Vídeo'
      };
    }
  }

  setCalcMediaStatus('');

  // Exclui do Storage os arquivos removidos durante a edição
  if (pendingRemovedStoragePaths.length > 0 && window._deleteProductMediaFromStorage) {
    const toRemove = [...pendingRemovedStoragePaths];
    pendingRemovedStoragePaths = [];
    toRemove.forEach((p) => window._deleteProductMediaFromStorage(p));
  }

  const productPayload = { ...item };
  if (finalGallery.length > 0) {
    productPayload.gallery = finalGallery;
  } else {
    delete productPayload.gallery;
  }
  if (finalVideo) {
    productPayload.video = finalVideo;
  } else {
    delete productPayload.video;
  }

  if (isUpdate && existingIdx !== -1) {
    const merged = { ...state.catalog[existingIdx], ...productPayload, id: targetId };
    if (!productPayload.category) delete merged.category;
    if (!productPayload.localFilePath) delete merged.localFilePath;
    state.catalog[existingIdx] = merged;
  } else {
    state.catalog.unshift({ id: targetId, ...productPayload });
  }

  // Compatibilidade: se usou Storage, limpa base64 pesado antigo; se caiu em fallback, grava capa no Firestore
  if (finalGallery.length > 0) {
    if (customImages[targetId]) {
      delete customImages[targetId];
      saveCustomImages();
    }
  } else if (fallbackCoverDataUrl || pendingCalcPhotoDataUrl) {
    const coverToSave = fallbackCoverDataUrl || pendingCalcPhotoDataUrl;
    customImages[targetId] = coverToSave;
    saveCustomImages();
    if (window._saveProductImageToCloud) window._saveProductImageToCloud(targetId, coverToSave);
  }

  cancelEditMode();
  if (window.logAudit) {
    window.logAudit(isUpdate ? 'update' : 'create', 'Catálogo', `${isUpdate ? 'Atualizou' : 'Incluiu'} produto "${item.name}" (margem ${item.margin}%)`);
  }
  persist();
  renderAll();
  if (window._isSignedIn && window._saveVitrineToCloud && window._buildVitrinePayload) {
    window._saveVitrineToCloud(window._buildVitrinePayload(false));
  }
  toast(isUpdate ? `"${item.name}" atualizado no catálogo e na Vitrine!` : `"${item.name}" adicionado ao catálogo e à Vitrine!`);
}

// =========================================================================
// BAMBU STUDIO .GCODE / .3MF IMPORTER
// =========================================================================
function matchFilamentFromSlicer(typeStr, colorHex, fallbackIdx) {
  const t = (typeStr || '').toUpperCase();
  const byType = state.filaments.filter((f) => f.type.toUpperCase() === t);
  const pool = byType.length > 0 ? byType : state.filaments;
  if (colorHex && colorHex.startsWith('#') && colorHex.length >= 7) {
    const target = [
      parseInt(colorHex.slice(1, 3), 16),
      parseInt(colorHex.slice(3, 5), 16),
      parseInt(colorHex.slice(5, 7), 16)
    ];
    let best = pool[0];
    let bestDist = Infinity;
    for (const f of pool) {
      const hex = f.color || '#000000';
      const rgb = [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
      const dist = Math.hypot(target[0] - rgb[0], target[1] - rgb[1], target[2] - rgb[2]);
      if (dist < bestDist) { bestDist = dist; best = f; }
    }
    return best.id;
  }
  return (pool[fallbackIdx % pool.length] || getDefaultFilament()).id;
}

function compressImageDataUrlToJpeg(dataUrl, maxDim = 420) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        let w = img.width || maxDim;
        let h = img.height || maxDim;
        if (w > h && w > maxDim) { h = Math.round(h * maxDim / w); w = maxDim; }
        else if (h >= w && h > maxDim) { w = Math.round(w * maxDim / h); h = maxDim; }
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      } catch (err) {
        reject(err);
      }
    };
    img.onerror = () => reject(new Error('Falha ao decodificar miniatura do arquivo.'));
    img.src = dataUrl;
  });
}

function resetCalcFormForNewImport() {
  editingProductId = null;
  pendingRemovedStoragePaths = [];
  pendingCalcPhotoDataUrl = null;
  pendingCalcGallery = [];
  if (pendingCalcVideo && pendingCalcVideo.file && pendingCalcVideo.url && pendingCalcVideo.url.startsWith('blob:')) {
    try { URL.revokeObjectURL(pendingCalcVideo.url); } catch (_) {}
  }
  pendingCalcVideo = null;

  const setVal = (id, val) => { const el = document.getElementById(id); if (el) el.value = val; };
  setVal('cName', '');
  setVal('cHours', 0);
  setVal('cMins', 0);
  setVal('cLabor', 5);
  setVal('cExtras', 0);
  setVal('cPack', 3.5);
  setVal('cMargin', 35);
  setVal('cComparePrice', '');
  setVal('cLocalFilePath', '');
  setVal('cPhotoInput', '');
  setVal('cVideoInput', '');

  const showVitEl = document.getElementById('cShowVitrine');
  const featEl = document.getElementById('cFeatured');
  if (showVitEl) showVitEl.checked = true;
  if (featEl) featEl.checked = false;

  setCalcMediaStatus('');
  updateCalcPhotoPreviewUI('');
  syncCalcCategoryUI('auto');
  updateEditModeUI();
}

function renderGcodeAccessoriesAlert(detected) {
  const el = document.getElementById('gcodeAccessoriesAlert');
  if (!el) return;
  if (Array.isArray(detected) && detected.length > 0) {
    el.className = 'p-3 rounded-xl text-xs border bg-amber-500/10 border-amber-500/35 text-amber-900 dark:text-amber-200';
    el.innerHTML = `<strong>🔩 Possíveis acessórios extras encontrados no arquivo:</strong> ${detected.map(escapeHtml).join(' • ')}.<br><span class="opacity-85">O campo <strong>Acessórios Extras (R$)</strong> foi zerado em <strong>R$ 0,00</strong> — se você for usar esses itens na montagem, informe o custo real deles antes de salvar.</span>`;
    el.classList.remove('hidden');
  } else {
    el.className = 'p-3 rounded-xl text-xs border bg-emerald-500/10 border-emerald-500/30 text-emerald-800 dark:text-emerald-200';
    el.innerHTML = `<strong>✅ Nenhum acessório extra (parafuso, ímã, rolamento ou pausa) detectado neste arquivo.</strong> Formulário limpo da peça anterior — <strong>Acessórios Extras: R$ 0,00</strong> e <strong>Embalagem: R$ 3,50</strong>.`;
    el.classList.remove('hidden');
  }
}

async function processBambuFile(file) {
  const statusEl = document.getElementById('gcodeStatusMsg');
  statusEl.textContent = `Lendo "${file.name}"...`;
  try {
    const parsed = await window.parseBambuFile(file);

    // Limpa 100% os campos e mídias da peça anterior antes de preencher o novo arquivo
    resetCalcFormForNewImport();

    if (parsed.name) document.getElementById('cName').value = parsed.name;
    syncCalcCategoryUI('auto');
    const localPathEl = document.getElementById('cLocalFilePath');
    if (localPathEl && file && file.name) {
      const catAuto = getAutoProductCategory({ name: parsed.name || file.name });
      localPathEl.value = suggestLocalFilePath(file.name, catAuto);
    }
    document.getElementById('cHours').value = parsed.hours;
    document.getElementById('cMins').value = parsed.mins;

    if (parsed.filaments && parsed.filaments.length > 0) {
      calcFilamentRows = parsed.filaments.slice(0, 4).map((f, idx) => ({
        filId: matchFilamentFromSlicer(f.type, f.color, idx),
        weight: Math.max(1, Math.round(f.weight))
      }));
    } else if (parsed.totalWeight > 0) {
      calcFilamentRows = [{ filId: getDefaultFilament().id, weight: Math.round(parsed.totalWeight) }];
    }

    const rawThumbs = Array.isArray(parsed.thumbnails) && parsed.thumbnails.length > 0
      ? parsed.thumbnails
      : (parsed.thumbnailDataUrl ? [parsed.thumbnailDataUrl] : []);

    let extractedCount = 0;
    if (rawThumbs.length > 0) {
      const extractedEntries = [];
      for (const raw of rawThumbs) {
        let thumbUrl = '';
        try {
          thumbUrl = await compressImageDataUrlToJpeg(raw, 960);
        } catch (_) {
          if (raw.length < 350000) thumbUrl = raw;
        }
        if (thumbUrl) {
          extractedEntries.push({ url: thumbUrl, isDataUrl: true, size: Math.round((thumbUrl.length * 3) / 4) });
        }
      }
      if (extractedEntries.length > 0) {
        extractedCount = extractedEntries.length;
        pendingCalcGallery = extractedEntries;
        pendingCalcPhotoDataUrl = extractedEntries[0].url;
      }
    }

    let videoExtracted = false;
    if (parsed.video && parsed.video.blob) {
      pendingCalcVideo = {
        file: parsed.video.blob,
        name: parsed.video.name || 'video-peca.mp4',
        size: parsed.video.size || parsed.video.blob.size || 0,
        url: URL.createObjectURL(parsed.video.blob)
      };
      videoExtracted = true;
    }

    updateCalcPhotoPreviewUI(pendingCalcGallery[0] ? pendingCalcGallery[0].url : '');
    renderGcodeAccessoriesAlert(parsed.detectedAccessories || []);
    renderCalcFilamentsUI();
    recalc();

    const changesTxt = parsed.filamentChanges > 0 ? ` • ${parsed.filamentChanges} trocas AMS` : '';
    const photoTxt = extractedCount > 0
      ? ` • 📷 ${extractedCount} ${extractedCount === 1 ? 'foto' : 'fotos'}`
      : '';
    const videoTxt = videoExtracted ? ' • 🎬 Vídeo extraído!' : '';
    statusEl.textContent = `✓ Importado: ${parsed.totalWeight}g • ${parsed.hours}h${String(parsed.mins).padStart(2, '0')} (${calcFilamentRows.length} ${calcFilamentRows.length === 1 ? 'cor' : 'cores'})${changesTxt}${photoTxt}${videoTxt}`;
    if (pendingCalcGallery.length > MAX_PRODUCT_GALLERY_PHOTOS) {
      toast(`⚠️ ${pendingCalcGallery.length} fotos extraídas (máximo ${MAX_PRODUCT_GALLERY_PHOTOS}). Exclua as que não quiser clicando no ✕ antes de salvar!`);
    } else if (extractedCount > 0 || videoExtracted) {
      const midiaParts = [];
      if (extractedCount > 0) midiaParts.push(`${extractedCount} ${extractedCount === 1 ? 'foto' : 'fotos'}`);
      if (videoExtracted) midiaParts.push('1 vídeo');
      toast(`Dados + ${midiaParts.join(' e ')} preenchidos automaticamente!`);
    } else {
      toast('Dados do Bambu Studio preenchidos automaticamente!');
    }
  } catch (err) {
    statusEl.textContent = `⚠ ${err.message || 'Não foi possível ler o arquivo.'}`;
    toast(err.message || 'Erro ao importar arquivo.');
  }
}

function handleBambuFileInput(ev) {
  const file = ev.target.files && ev.target.files[0];
  if (file) processBambuFile(file);
  ev.target.value = '';
}

function initGcodeDropZone() {
  const dz = document.getElementById('gcodeDropZone');
  if (!dz) return;
  ['dragenter', 'dragover'].forEach((evt) => {
    dz.addEventListener(evt, (e) => {
      e.preventDefault();
      dz.classList.add('drop-active');
    });
  });
  ['dragleave', 'drop'].forEach((evt) => {
    dz.addEventListener(evt, (e) => {
      e.preventDefault();
      dz.classList.remove('drop-active');
    });
  });
  dz.addEventListener('drop', (e) => {
    const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (file) processBambuFile(file);
  });
}

// =========================================================================
// WHATSAPP QUOTES, VITRINE SHARING & CARE CARDS
// =========================================================================
function copyTextToClipboard(text, successMsg) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => toast(successMsg)).catch(() => {
      prompt('Copie o texto abaixo:', text);
    });
  } else {
    prompt('Copie o texto abaixo:', text);
  }
}

function formatQuoteMessage(item) {
  const c = computeCosts(item);
  const pixCh = state.config.channels.find((x) => x.id === 'pix') || state.config.channels[0];
  const cardCh = state.config.channels.find((x) => x.id === 'card') || state.config.channels[1] || pixCh;
  const psych = document.getElementById('cPsychPrice') && document.getElementById('cPsychPrice').checked;
  const pPix = computeChannelPrice(c.total, pixCh, item.margin, { psychPrice: psych }).price;
  const pCard = computeChannelPrice(c.total, cardCh, item.margin, { psychPrice: psych }).price;
  const fils = getProductFilaments(item).map((x) => getFilament(x.filId).name).join(' + ');

  return [
    `✨ *Orçamento — 3DEMIX*`,
    ``,
    `📦 *Peça:* ${item.name}`,
    `🎨 *Material/Cor:* ${fils}`,
    `💰 *Valor no Pix:* ${brl(pPix)}`,
    `💳 *No Cartão:* ${brl(pCard)}`,
    `⏱️ *Produção sob encomenda:* 1 a 2 dias úteis`,
    ``,
    `Qualquer dúvida ou se quiser outra cor, é só me chamar! 🚀`
  ].join('\n');
}

function copyCalcWhatsAppQuote() {
  copyTextToClipboard(formatQuoteMessage(getCalcItem()), 'Orçamento copiado! Cole no WhatsApp.');
}

function copyProductWhatsAppQuote(prodId) {
  const p = state.catalog.find((x) => x.id === prodId);
  if (!p) return;
  copyTextToClipboard(formatQuoteMessage(p), 'Orçamento da peça copiado pro WhatsApp!');
}

function formatColorNameForVitrine(raw) {
  const bruto = String(raw || '').replace(/\s*\([^)]*\)/g, '').trim();
  if (!bruto) return '';
  const pareceNfe = /\b(FILAMENTO|PESO|DI[ÂA]METRO|1[,.]75\s*MM|1\s*KG|500\s*G|PREMIUM|HIGH\s*SPEED)\b/i.test(bruto)
    || (bruto.length > 16 && bruto === bruto.toUpperCase());
  if (!pareceNfe) return bruto;
  let limpo = bruto
    .replace(/\bFILAMENTO\b/gi, '')
    .replace(/\b(HIGH\s*SPEED|PREMIUM|PRO|PLUS|BASIC|REFIL|REFILL|CARRETEL|ROLO)\b/gi, '')
    .replace(/\bPESO\b/gi, '')
    .replace(/\bDI[ÂA]METRO\b/gi, '')
    .replace(/\b\d+[,.]?\d*\s*(KG|G|MM)\b/gi, '')
    .replace(/\b(PLA\+?|PETG|ABS|ASA|TPU)\b/gi, '')
    .replace(/[-–—|/]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!limpo) limpo = bruto;
  const minusculas = new Set(['de', 'do', 'da', 'dos', 'das', 'e', 'com']);
  return limpo.toLowerCase().split(' ').map((p, i) => (i > 0 && minusculas.has(p) ? p : p.charAt(0).toUpperCase() + p.slice(1))).join(' ');
}

window._buildVitrinePayload = function (compactForHash) {
  const pixCh = state.config.channels.find((c) => c.id === 'pix') || state.config.channels[0];
  const cardCh = state.config.channels.find((c) => c.id === 'card') || state.config.channels[1] || pixCh;
  const visibleCatalog = state.catalog
    .filter((p) => !p.hiddenFromVitrine)
    .sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));

  return {
    storeUid: window._workspaceUid || window._currentUid || '',
    whatsapp: state.config.whatsapp || '',
    instagram: state.config.instagram || DEFAULT_INSTAGRAM_HANDLE,
    pixKey: state.config.pixKey || 'contato@3demix.com.br',
    pixName: state.config.pixName || '3DEMIX Impressão 3D',
    pixCity: state.config.pixCity || 'Belo Horizonte',
    googleReviewUrl: state.config.googleReviewUrl || DEFAULT_GOOGLE_REVIEW_URL,
    paymentMethods: {
      pix: state.config.paymentMethods ? state.config.paymentMethods.pix !== false : true,
      card: state.config.paymentMethods ? Boolean(state.config.paymentMethods.card) : false,
      cash: state.config.paymentMethods ? Boolean(state.config.paymentMethods.cash) : false,
    },
    shipping: {
      originCep: String(state.config.originCep || '31525-020').replace(/\D/g, '').slice(0, 8) || '31525020',
      packWeightGrams: Math.max(0, Number(state.config.packWeightGrams ?? 100) || 0),
      boxHeight: Math.max(2, Number(state.config.boxHeight) || 8),
      boxWidth: Math.max(11, Number(state.config.boxWidth) || 12),
      boxLength: Math.max(16, Number(state.config.boxLength) || 17),
      freeShipMin: Math.max(0, Number(state.config.freeShipMin) || 0),
    },
    colors: state.filaments
      .filter((f) => (f.leftGrams || 0) >= 50)
      .map((f) => ({ name: formatColorNameForVitrine(f.name), type: f.type, color: f.color })),
    products: visibleCatalog.map((p) => {
      const c = computeCosts(p);
      const prodFils = getProductFilaments(p);
      const primary = getFilament(prodFils[0].filId);
      const totalWeightGrams = Math.round(prodFils.reduce((s, item) => s + (Number(item.weight) || 0), 0));
      const entry = {
        id: p.id,
        name: p.name,
        type: primary.type,
        color: primary.color,
        pixPrice: Math.round(computeChannelPrice(c.total, pixCh, p.margin).price * 100) / 100,
        cardPrice: Math.round(computeChannelPrice(c.total, cardCh, p.margin).price * 100) / 100
      };
      if (totalWeightGrams > 0) entry.weightGrams = totalWeightGrams;
      if (p.featured) entry.featured = true;
      if (Number(p.comparePrice) > 0) entry.comparePrice = Math.round(Number(p.comparePrice) * 100) / 100;
      if (isManualCategoryValid(p.category)) entry.category = normalizePanelCategoryId(p.category);
      if (!compactForHash) {
        const galleryUrls = Array.isArray(p.gallery)
          ? p.gallery.map((g) => (g && g.url ? String(g.url) : '')).filter(Boolean)
          : [];
        const fallbackImg = customImages[p.id] || p.defaultImg || '';
        const cover = galleryUrls[0] || fallbackImg;
        if (cover) entry.image = cover;
        if (galleryUrls.length > 1) entry.images = galleryUrls;
        if (p.video && p.video.url) entry.video = String(p.video.url);
      }
      return entry;
    })
  };
};

async function syncVitrineNow() {
  if (!window._isSignedIn || !window._saveVitrineToCloud) {
    toast('Faça login com sua conta Google para publicar na vitrine 3demix.com.br.');
    return;
  }
  toast('Sincronizando catálogo com 3demix.com.br...');
  const res = await window._saveVitrineToCloud(window._buildVitrinePayload(false));
  if (res && res.ok) {
    const suffix = res.imagesStripped ? ' (fotos grandes otimizadas)' : '';
    toast(`✅ Vitrine 3demix.com.br atualizada com ${res.count} produtos${suffix}!`);
  } else {
    toast('Erro ao sincronizar vitrine: ' + ((res && res.error) || 'verifique sua conexão'));
  }
}

function shareVitrineLink() {
  if (window._saveVitrineToCloud) {
    window._saveVitrineToCloud(window._buildVitrinePayload(false));
  }
  copyTextToClipboard(PUBLIC_VITRINE_URL, 'Link da Vitrine copiado: https://3demix.com.br');
}

function openCareCardModal() {
  document.getElementById('careCardModal').classList.remove('hidden');
}
function closeCareCardModal() {
  document.getElementById('careCardModal').classList.add('hidden');
}

function generateCareCardPdf() {
  const material = document.getElementById('ccMaterial').value;
  const layout = document.getElementById('ccLayout').value;
  const qrTarget = document.getElementById('ccQrTarget').value;
  const customNote = document.getElementById('ccNote').value.trim();

  const waDigits = String(state.config.whatsapp || '').replace(/\D/g, '');
  const fullWa = waDigits ? (waDigits.startsWith('55') ? waDigits : '55' + waDigits) : '';

  let qrUrl = PUBLIC_VITRINE_URL;
  if (qrTarget === 'whatsapp' && fullWa) qrUrl = `https://wa.me/${fullWa}`;

  window.openCareCardPrint({
    material,
    layout,
    qrUrl,
    handleText: 'Instagram em manutenção',
    whatsappDisplay: waDigits ? `WhatsApp: ${state.config.whatsapp}` : '',
    customNote,
    rollWidthMm: Number(state.config.thermalRollWidth) || 80
  });
  closeCareCardModal();
}

function printCalcThermalQuote() {
  const item = getCalcItem();
  const c = computeCosts(item);
  const pixCh = state.config.channels.find((x) => x.id === 'pix') || state.config.channels[0];
  const cardCh = state.config.channels.find((x) => x.id === 'card') || state.config.channels[1] || pixCh;
  const psych = document.getElementById('cPsychPrice') && document.getElementById('cPsychPrice').checked;
  const pixPrice = computeChannelPrice(c.total, pixCh, item.margin, { psychPrice: psych }).price;
  const cardPrice = computeChannelPrice(c.total, cardCh, item.margin, { psychPrice: psych }).price;
  const filamentsText = getProductFilaments(item).map((x) => getFilament(x.filId).name).join(' + ');

  window.printThermalQuote({
    name: item.name,
    filamentsText,
    pixPrice,
    cardPrice,
    qrUrl: PUBLIC_VITRINE_URL,
    instagram: 'Instagram em manutenção',
    whatsapp: state.config.whatsapp || '',
    rollWidthMm: Number(state.config.thermalRollWidth) || 80
  });
}

function printSaleReceipt(saleId) {
  const s = state.sales.find((x) => x.id === saleId);
  if (!s) return;
  window.printThermalReceipt({
    date: s.date,
    prodName: s.prodName,
    channelName: s.channelName,
    qty: s.qty,
    totalRev: s.totalRev,
    qrUrl: PUBLIC_VITRINE_URL,
    instagram: 'Instagram em manutenção',
    whatsapp: state.config.whatsapp || '',
    rollWidthMm: Number(state.config.thermalRollWidth) || 80
  });
}

function printOrderTicket(orderId) {
  const o = state.orders.find((x) => x.id === orderId);
  if (!o) return;
  window.printProductionTicket({
    ...o,
    rollWidthMm: Number(state.config.thermalRollWidth) || 80
  });
}

function printFilamentTag(filId) {
  const f = getFilament(filId);
  if (!f) return;
  window.printFilamentLabel({
    ...f,
    rollWidthMm: Number(state.config.thermalRollWidth) || 80
  });
}

// =========================================================================
// TAB 3: CATÁLOGO & VENDAS (SUB-ABAS, DROPDOWNS E CARDS LIMPOS)
// =========================================================================
let activeCatalogSubtab = 'catalogo';

function switchCatalogSubtab(sub) {
  activeCatalogSubtab = sub === 'vendas' ? 'vendas' : 'catalogo';
  closeCatalogMenus();
  ['catalogo', 'vendas'].forEach((k) => {
    const panel = document.getElementById(`catSub-${k}`);
    const btn = document.getElementById(`catSubBtn-${k}`);
    const isActive = k === activeCatalogSubtab;
    if (panel) panel.classList.toggle('hidden', !isActive);
    if (btn) {
      btn.className = isActive
        ? 'px-3.5 py-2 rounded-xl text-xs font-bold bg-[var(--primary)] text-[var(--primary-foreground)] transition cursor-pointer whitespace-nowrap'
        : 'px-3.5 py-2 rounded-xl text-xs font-semibold bg-[var(--secondary)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition cursor-pointer whitespace-nowrap';
    }
  });
}

function closeCatalogMenus() {
  document.querySelectorAll('.cat-dropdown').forEach((el) => el.classList.add('hidden'));
}

function toggleCatalogMenu(menuId, ev) {
  if (ev) ev.stopPropagation();
  const target = document.getElementById(menuId);
  if (!target) return;
  const wasHidden = target.classList.contains('hidden');
  closeCatalogMenus();
  if (wasHidden) target.classList.remove('hidden');
}

// ===== Categorias do Catálogo (mesmas 9 pastas do usuário e da Vitrine: public/vitrine-core.js) =====
const PANEL_CATEGORY_FALLBACK = [
  { id: 'banheiro', rotulo: 'Banheiro' },
  { id: 'brinquedos', rotulo: 'Brinquedos' },
  { id: 'casa', rotulo: 'Casa e organização' },
  { id: 'cozinha', rotulo: 'Cozinha' },
  { id: 'decoracao', rotulo: 'Decoração e plantas' },
  { id: 'escritorio', rotulo: 'Escritório' },
  { id: 'ferramentas', rotulo: 'Ferramentas' },
  { id: 'games', rotulo: 'Games' },
  { id: 'musica', rotulo: 'Música e hobbies' },
];
const PANEL_CATEGORY_ICONS = {
  banheiro: '🚿',
  brinquedos: '🧸',
  casa: '🏠',
  cozinha: '🍳',
  decoracao: '🪴',
  escritorio: '💻',
  ferramentas: '🛠️',
  games: '🎮',
  musica: '🎸',
};
const LEGACY_PANEL_CATEGORIES = { gamer: 'games', tech: 'escritorio', presentes: 'brinquedos' };
let catalogCategoryFilter = 'ALL';

function normalizePanelCategoryId(id) {
  const raw = String(id || '');
  return LEGACY_PANEL_CATEGORIES[raw] || raw;
}

function getPanelCategories() {
  const core = window.__vitrineCore;
  return core && Array.isArray(core.CATEGORIAS)
    ? core.CATEGORIAS.filter((c) => c.id !== 'ALL')
    : PANEL_CATEGORY_FALLBACK;
}

function getPanelCategoryLabel(id) {
  const norm = normalizePanelCategoryId(id);
  const found = getPanelCategories().find((c) => c.id === norm);
  return `${PANEL_CATEGORY_ICONS[norm] || '📦'} ${found ? found.rotulo : 'Casa e organização'}`;
}

function getAutoProductCategory(p) {
  const core = window.__vitrineCore;
  return core ? core.inferirCategoria(p && p.name) : 'casa';
}

function isManualCategoryValid(id) {
  const norm = normalizePanelCategoryId(id);
  return getPanelCategories().some((c) => c.id === norm);
}

function getProductCategoryId(p) {
  if (p && isManualCategoryValid(p.category)) return normalizePanelCategoryId(p.category);
  return getAutoProductCategory(p);
}

function getSaleCategoryId(s) {
  const prod = state.catalog.find((x) => x.id === s.prodId);
  return getProductCategoryId(prod || { name: s.prodName });
}

function setCatalogCategoryFilter(id) {
  catalogCategoryFilter = id || 'ALL';
  renderCatalogAndSales();
}

function setProductCategory(prodId, value) {
  const p = state.catalog.find((x) => x.id === prodId);
  if (!p) return;
  if (value === 'auto' || !isManualCategoryValid(value)) delete p.category;
  else p.category = value;
  const finalId = getProductCategoryId(p);
  if (window.logAudit) {
    window.logAudit('update', 'Catálogo', `Categoria de "${p.name}" → ${getPanelCategoryLabel(finalId)}${p.category ? ' (manual)' : ' (automática)'}`);
  }
  persist();
  renderAll();
  if (window._isSignedIn && window._saveVitrineToCloud && window._buildVitrinePayload) {
    window._saveVitrineToCloud(window._buildVitrinePayload(false));
  }
  toast(`"${p.name}" agora está em ${getPanelCategoryLabel(finalId)}${p.category ? '' : ' (automático)'}.`);
}

function renderCatalogAndSales() {
  const pixCh = state.config.channels.find((c) => c.id === 'pix') || state.config.channels[0];
  const cardCh = state.config.channels.find((c) => c.id === 'card') || state.config.channels[1] || pixCh;
  const shopeeCh = state.config.channels.find((c) => c.id === 'shopee') || state.config.channels[0];
  const mlCh = state.config.channels.find((c) => c.id === 'ml_classic') || state.config.channels[0];

  // Dynamic Catalog Header Count
  const headerTitle = document.getElementById('catalogHeaderTitle');
  if (headerTitle) headerTitle.textContent = `Meu Catálogo (${state.catalog.length})`;

  // Populate Material Filter
  const matSel = document.getElementById('catMatFilter');
  const prevMat = matSel.value;
  const mats = Array.from(new Set(state.filaments.map((f) => f.type)));
  matSel.innerHTML = `<option value="ALL">Todos os materiais</option>` + mats.map((m) => `<option value="${m}">${m}</option>`).join('');
  if (prevMat && (prevMat === 'ALL' || mats.includes(prevMat))) matSel.value = prevMat;

  const q = (document.getElementById('catSearch').value || '').trim().toLowerCase();
  const matFilter = matSel.value;
  const sortMode = document.getElementById('catSort').value;

  let enriched = state.catalog.map((p) => {
    const fils = getProductFilaments(p);
    const primary = getFilament(fils[0].filId);
    const c = computeCosts(p);
    const pPix = computeChannelPrice(c.total, pixCh, p.margin);
    const pCard = computeChannelPrice(c.total, cardCh, p.margin);
    const pShopee = computeChannelPrice(c.total, shopeeCh, p.margin);
    const pMl = computeChannelPrice(c.total, mlCh, p.margin);
    const profitHr = c.totalHours > 0 ? pShopee.profit / c.totalHours : 0;
    const catId = getProductCategoryId(p);
    const catManual = isManualCategoryValid(p.category);
    return { p, fils, primary, c, pPix, pCard, pShopee, pMl, profitHr, catId, catManual };
  });

  if (q) {
    enriched = enriched.filter((x) => x.p.name.toLowerCase().includes(q));
  }
  if (matFilter !== 'ALL') {
    enriched = enriched.filter((x) => x.fils.some((f) => getFilament(f.filId).type === matFilter));
  }

  // Chips de categoria (contagem respeita busca + material)
  const categories = getPanelCategories();
  if (catalogCategoryFilter !== 'ALL' && !categories.some((c) => c.id === catalogCategoryFilter)) catalogCategoryFilter = 'ALL';
  const chipsEl = document.getElementById('catCategoryChips');
  if (chipsEl) {
    const countFor = (id) => enriched.filter((x) => x.catId === id).length;
    const chip = (id, label, count) => {
      const active = catalogCategoryFilter === id;
      return `<button type="button" onclick="setCatalogCategoryFilter('${id}')" aria-pressed="${active}" class="px-3 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer whitespace-nowrap ${active ? 'bg-[var(--primary)] text-[var(--primary-foreground)] border-[var(--primary)]' : 'bg-[var(--card)] text-[var(--foreground)] border-[var(--border)] hover:border-[var(--primary)]'}">${label} <span class="opacity-75">${count}</span></button>`;
    };
    chipsEl.innerHTML = chip('ALL', '📦 Todas', enriched.length)
      + categories.map((c) => chip(c.id, getPanelCategoryLabel(c.id), countFor(c.id))).join('');
  }
  if (catalogCategoryFilter !== 'ALL') {
    enriched = enriched.filter((x) => x.catId === catalogCategoryFilter);
  }

  if (sortMode === 'profit_hr') enriched.sort((a, b) => b.profitHr - a.profitHr);
  else if (sortMode === 'cost_asc') enriched.sort((a, b) => a.c.total - b.c.total);
  else if (sortMode === 'pix_asc') enriched.sort((a, b) => a.pPix.price - b.pPix.price);
  else if (sortMode === 'name_asc') enriched.sort((a, b) => a.p.name.localeCompare(b.p.name, 'pt-BR'));

  const grid = document.getElementById('catalogGrid');
  if (enriched.length === 0) {
    grid.innerHTML = `<div class="col-span-full py-10 text-center text-xs text-[var(--muted-foreground)] friendly-card">Nenhum produto encontrado com esses filtros.</div>`;
  } else {
    const renderCatalogCard = ({ p, fils, primary, c, pPix, pCard, pShopee, pMl, profitHr, catId, catManual }) => {
      const imgSrc = getProductImage(p);
      const colorDots = fils.map((f) => `<span class="w-2.5 h-2.5 rounded-full border border-white/60 shrink-0" style="background:${getFilament(f.filId).color}"></span>`).join('');
      const amsTag = fils.length > 1 ? ` • ${fils.length} cores` : '';
      const isHidden = Boolean(p.hiddenFromVitrine);
      const isFeatured = Boolean(p.featured);
      const hasPromo = Number(p.comparePrice) > pPix.price;

      // Apenas 1 selo prioritário no topo para manter o visual limpo
      let topBadge = '';
      if (isHidden) {
        topBadge = `<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-black/75 text-amber-300">🙈 Oculto</span>`;
      } else if (isFeatured) {
        topBadge = `<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-[#0A3FD6] text-white">★ Mais vendido</span>`;
      } else if (hasPromo) {
        topBadge = `<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-[#050B3A] text-[#00E5FF]">Oferta</span>`;
      }

      const galleryCount = Array.isArray(p.gallery) ? p.gallery.length : (imgSrc ? 1 : 0);
      const hasVideo = Boolean(p.video && p.video.url);

      return `
        <div class="rounded-2xl border border-[var(--border)] bg-[var(--card)] overflow-visible flex flex-col transition-shadow hover:shadow-md ${isHidden ? 'opacity-80' : ''}">
          <div class="relative aspect-[4/3] bg-[#f4f6fb] dark:bg-[var(--secondary)] rounded-t-2xl overflow-hidden group">
            ${imgSrc
              ? `<img src="${imgSrc}" alt="${escapeHtml(p.name)}" onclick="openPhotoModal('${p.id}')" class="w-full h-full object-contain p-1.5 cursor-pointer transition-transform duration-300 group-hover:scale-105" />`
              : `<div class="w-full h-full flex flex-col items-center justify-center text-xs text-[var(--muted-foreground)] gap-1"><span>📷 Sem foto</span></div>`
            }
            ${topBadge ? `<div class="absolute top-2.5 left-2.5">${topBadge}</div>` : ''}
            ${galleryCount > 1 || hasVideo ? `
              <button type="button" onclick="openPhotoModal('${p.id}')" title="Ver galeria e escolher qual foto será a capa" class="absolute bottom-2 left-2 px-2 py-1 rounded-lg text-[10px] font-bold bg-black/70 text-white hover:bg-[var(--primary)] transition cursor-pointer">
                ${galleryCount > 1 ? `📷 ${galleryCount} fotos · ★ Capa` : ''}${galleryCount > 1 && hasVideo ? ' · ' : ''}${hasVideo ? '🎬 Vídeo' : ''}
              </button>
            ` : ''}
            <label title="Enviar nova foto (define como capa)" class="absolute top-2.5 right-2.5 px-2 py-1 rounded-lg text-[11px] font-semibold bg-black/60 text-white hover:bg-black/80 cursor-pointer">
              📷 Foto
              <input type="file" accept="image/*" onchange="uploadProductPhoto('${p.id}', event)" class="hidden" />
            </label>
          </div>

          <div class="p-3.5 flex-1 flex flex-col justify-between space-y-3">
            <div class="space-y-1">
              <h3 class="text-sm font-bold leading-snug line-clamp-1" title="${escapeHtml(p.name)}">${escapeHtml(p.name)}</h3>
              <div class="flex items-center justify-between gap-2 text-[11px] text-[var(--muted-foreground)] tabular-nums">
                <span class="inline-flex items-center gap-1.5 min-w-0 truncate">
                  <span class="inline-flex items-center gap-0.5">${colorDots}</span>
                  <span class="truncate">${primary.type} • ${Math.round(c.totalWeight)}g • ${p.hours}h${String(p.mins).padStart(2, '0')}${amsTag}</span>
                </span>
                <span class="text-[var(--success)] font-bold shrink-0">${brl(profitHr)}/h</span>
              </div>
              <select onchange="setProductCategory('${p.id}', this.value)" title="Categoria (usada no Painel e na Vitrine 3demix.com.br)" class="w-full mt-1 px-2 py-1 rounded-lg text-[11px] font-semibold bg-[var(--secondary)] border ${catManual ? 'border-[var(--primary)]' : 'border-[var(--border)]'} text-[var(--foreground)] cursor-pointer">
                <option value="auto" ${catManual ? '' : 'selected'}>🤖 Automático: ${escapeHtml(getPanelCategoryLabel(getAutoProductCategory(p)))}</option>
                ${getPanelCategories().map((cat) => `<option value="${cat.id}" ${catManual && catId === cat.id ? 'selected' : ''}>✋ ${escapeHtml(getPanelCategoryLabel(cat.id))}</option>`).join('')}
              </select>
            </div>

            <!-- Bloco de Preço enxuto: Pix em destaque + linha compacta dos canais -->
            <div class="p-2.5 rounded-xl bg-[var(--background)] border border-[var(--border)] space-y-1.5 tabular-nums">
              <div class="flex items-baseline justify-between gap-2">
                <span class="text-[11px] font-semibold text-[var(--muted-foreground)]">Preço Pix</span>
                <div class="flex items-baseline gap-1.5">
                  ${hasPromo ? `<span class="text-[11px] line-through text-[var(--muted-foreground)]">${brl(p.comparePrice)}</span>` : ''}
                  <strong class="text-base font-extrabold text-[var(--success)]">${brl(pPix.price)}</strong>
                </div>
              </div>
              <div class="flex items-center justify-between text-[11px] text-[var(--muted-foreground)] pt-1 border-t border-[var(--border)]/70">
                <span>Cartão <strong class="text-[var(--foreground)]">${brl(pCard.price)}</strong></span>
                <span>Shopee <strong class="text-[var(--primary)]">${brl(pShopee.price)}</strong></span>
                <span>ML <strong class="text-[var(--foreground)]">${brl(pMl.price)}</strong></span>
              </div>
            </div>

            <!-- Apenas 2 botões principais + Menu ⋯ -->
            <div class="flex items-center gap-1.5 pt-0.5">
              <button onclick="openSaleModal('${p.id}')" class="flex-1 py-2 rounded-xl text-xs font-bold bg-[var(--primary)] text-[var(--primary-foreground)] hover:opacity-90 transition cursor-pointer">Vender</button>
              ${p.localFilePath ? `<button onclick="openLocalPrintFile('${p.id}')" title="Abrir arquivo 3D no Bambu Studio" class="px-3 py-2 rounded-xl text-xs font-bold bg-[var(--secondary)] text-[var(--primary)] border border-[var(--border)] hover:border-[var(--primary)] transition cursor-pointer">📂</button>` : ''}
              <button onclick="copyProductWhatsAppQuote('${p.id}')" title="Copiar orçamento rápido para WhatsApp" class="px-3 py-2 rounded-xl text-xs font-bold bg-[#25D366] text-white hover:opacity-90 transition cursor-pointer">💬</button>
              <div class="relative">
                <button type="button" onclick="toggleCatalogMenu('catCardMenu-${p.id}', event)" title="Mais opções do produto" class="px-3 py-2 rounded-xl text-xs font-extrabold bg-[var(--secondary)] text-[var(--foreground)] hover:opacity-90 transition cursor-pointer">⋯</button>
                <div id="catCardMenu-${p.id}" class="cat-dropdown hidden absolute right-0 bottom-full mb-1.5 w-48 bg-[var(--card)] border border-[var(--border)] rounded-xl shadow-xl p-1.5 z-30 text-xs space-y-0.5">
                  ${p.localFilePath ? `<button type="button" onclick="closeCatalogMenus(); openLocalPrintFile('${p.id}')" class="w-full text-left px-3 py-2 rounded-lg hover:bg-[var(--secondary)] cursor-pointer font-semibold text-[var(--primary)]">🖨️ Abrir no Bambu Studio</button>` : ''}
                  <button type="button" onclick="closeCatalogMenus(); loadToCalc('${p.id}')" class="w-full text-left px-3 py-2 rounded-lg hover:bg-[var(--secondary)] cursor-pointer font-semibold">✏️ Editar na Calculadora</button>
                  <button type="button" onclick="closeCatalogMenus(); openInternalUseModal('${p.id}')" class="w-full text-left px-3 py-2 rounded-lg hover:bg-[var(--secondary)] cursor-pointer font-semibold text-violet-700 dark:text-violet-300">🏠 Uso Próprio / Custo</button>
                  ${galleryCount > 1 ? `<button type="button" onclick="closeCatalogMenus(); openPhotoModal('${p.id}')" class="w-full text-left px-3 py-2 rounded-lg hover:bg-[var(--secondary)] cursor-pointer font-semibold">🖼️ Escolher Foto de Capa</button>` : ''}
                  <button type="button" onclick="closeCatalogMenus(); openAdGeneratorModal('${p.id}')" class="w-full text-left px-3 py-2 rounded-lg hover:bg-[var(--secondary)] cursor-pointer font-semibold">📝 Gerar Anúncio</button>
                  <button type="button" onclick="closeCatalogMenus(); openQuotePdfModal('${p.id}')" class="w-full text-left px-3 py-2 rounded-lg hover:bg-[var(--secondary)] cursor-pointer font-semibold">📄 Orçamento PDF / Zap</button>
                  <button type="button" onclick="closeCatalogMenus(); toggleProductVitrine('${p.id}')" class="w-full text-left px-3 py-2 rounded-lg hover:bg-[var(--secondary)] cursor-pointer font-semibold">${isHidden ? '👁️ Mostrar na Vitrine' : '🙈 Ocultar da Vitrine'}</button>
                  <div class="border-t border-[var(--border)] my-1"></div>
                  <button type="button" onclick="closeCatalogMenus(); deleteProduct('${p.id}')" class="w-full text-left px-3 py-2 rounded-lg hover:bg-[var(--secondary)] cursor-pointer font-semibold text-[var(--error)]">🗑️ Excluir produto</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
    };

    if (catalogCategoryFilter !== 'ALL') {
      grid.innerHTML = enriched.map(renderCatalogCard).join('');
    } else {
      // "Todas": seções separadas por categoria, na ordem da Vitrine
      grid.innerHTML = categories.map((cat) => {
        const items = enriched.filter((x) => x.catId === cat.id);
        if (items.length === 0) return '';
        return `
          <div class="col-span-full flex items-center gap-2 pt-2">
            <h3 class="text-sm font-extrabold">${escapeHtml(getPanelCategoryLabel(cat.id))}</h3>
            <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[var(--secondary)] text-[var(--primary)]">${items.length}</span>
            <div class="flex-1 border-t border-[var(--border)]"></div>
          </div>
        ` + items.map(renderCatalogCard).join('');
      }).join('');
    }
  }

  // Sales Channel Filter
  const chFilterEl = document.getElementById('salesChannelFilter');
  const prevCh = chFilterEl.value;
  chFilterEl.innerHTML = `<option value="ALL">Todos os canais</option>` + state.config.channels.map((c) => `<option value="${c.id}">${escapeHtml(c.name)}</option>`).join('');
  if (prevCh) chFilterEl.value = prevCh;

  // Sales Category Filter
  const salesCatEl = document.getElementById('salesCategoryFilter');
  const prevSalesCat = salesCatEl ? salesCatEl.value : 'ALL';
  if (salesCatEl) {
    salesCatEl.innerHTML = `<option value="ALL">Todas as categorias</option>` + categories.map((c) => `<option value="${c.id}">${escapeHtml(getPanelCategoryLabel(c.id))}</option>`).join('');
    salesCatEl.value = prevSalesCat && (prevSalesCat === 'ALL' || categories.some((c) => c.id === prevSalesCat)) ? prevSalesCat : 'ALL';
  }
  const salesCatFilter = salesCatEl ? salesCatEl.value : 'ALL';

  const salesByChannel = chFilterEl.value === 'ALL'
    ? state.sales
    : state.sales.filter((s) => s.channelId === chFilterEl.value);
  const filteredSales = salesCatFilter === 'ALL'
    ? salesByChannel
    : salesByChannel.filter((s) => getSaleCategoryId(s) === salesCatFilter);

  // Resumo por categoria (respeita o filtro de canal)
  const salesSummaryEl = document.getElementById('salesCategorySummary');
  if (salesSummaryEl) {
    const totals = categories.map((cat) => {
      const list = salesByChannel.filter((s) => getSaleCategoryId(s) === cat.id);
      return {
        cat,
        qty: list.reduce((sum, s) => sum + (Number(s.qty) || 0), 0),
        rev: list.reduce((sum, s) => sum + (Number(s.totalRev) || 0), 0),
        profit: list.reduce((sum, s) => sum + (Number(s.profit) || 0), 0),
      };
    }).filter((t) => t.qty > 0);
    salesSummaryEl.innerHTML = totals.length === 0 ? '' : totals.map((t) => {
      const active = salesCatFilter === t.cat.id;
      return `<button type="button" onclick="document.getElementById('salesCategoryFilter').value='${active ? 'ALL' : t.cat.id}'; renderCatalogAndSales()" class="text-left p-2.5 rounded-xl border ${active ? 'border-[var(--primary)] bg-[var(--secondary)]' : 'border-[var(--border)] bg-[var(--background)]'} hover:border-[var(--primary)] transition cursor-pointer tabular-nums">
        <div class="text-[11px] font-bold truncate">${escapeHtml(getPanelCategoryLabel(t.cat.id))}</div>
        <div class="text-[11px] text-[var(--muted-foreground)]">${t.qty} un • ${brl(t.rev)}</div>
        <div class="text-xs font-extrabold text-[var(--success)]">Lucro ${brl(t.profit)}</div>
      </button>`;
    }).join('');
  }

  const salesBadge = document.getElementById('salesCountBadge');
  if (salesBadge) salesBadge.textContent = `(${state.sales.length})`;

  const salesBody = document.getElementById('salesBody');
  if (filteredSales.length === 0) {
    salesBody.innerHTML = `<tr><td colspan="7" class="py-8 text-center text-[var(--muted-foreground)]">Nenhuma venda encontrada. Clique em <strong>Vender</strong> em qualquer produto do catálogo para registrar!</td></tr>`;
  } else {
    salesBody.innerHTML = filteredSales.map((s) => `
      <tr>
        <td class="py-2.5 pr-3 text-[var(--muted-foreground)]">${escapeHtml(s.date)}</td>
        <td class="py-2.5 px-2 font-semibold">${escapeHtml(s.prodName)}<div class="text-[10px] font-semibold text-[var(--muted-foreground)]">${escapeHtml(getPanelCategoryLabel(getSaleCategoryId(s)))}</div></td>
        <td class="py-2.5 px-2">${escapeHtml(s.channelName)}</td>
        <td class="py-2.5 px-2 text-right">${s.qty}</td>
        <td class="py-2.5 px-2 text-right font-semibold">${brl(s.totalRev)}</td>
        <td class="py-2.5 px-2 text-right font-bold text-[var(--success)]">${brl(s.profit)}</td>
        <td class="py-2.5 pl-2 text-right whitespace-nowrap space-x-2">
          <button onclick="printSaleReceipt('${s.id}')" title="Imprimir comprovante 80mm (Epson TM-T20)" class="text-xs font-semibold text-[var(--primary)] hover:underline cursor-pointer">🖨️ Cupom</button>
          <button onclick="deleteSale('${s.id}')" class="text-xs text-[var(--error)] hover:underline cursor-pointer">Estornar</button>
        </td>
      </tr>
    `).join('');
  }

  renderInternalUsesTable();
}

function exportSalesCSV() {
  if (state.sales.length === 0) {
    toast('Não há vendas para exportar ainda.');
    return;
  }
  const header = ['Data', 'Produto', 'Categoria', 'Canal', 'Quantidade', 'Total Venda (R$)', 'Lucro Liquido (R$)', 'Filamento Usado (g)'];
  const rows = state.sales.map((s) => [
    s.date,
    `"${String(s.prodName || '').replace(/"/g, '""')}"`,
    `"${getPanelCategoryLabel(getSaleCategoryId(s)).replace(/^\S+\s/, '')}"`,
    `"${String(s.channelName || '').replace(/"/g, '""')}"`,
    s.qty,
    (s.totalRev || 0).toFixed(2).replace('.', ','),
    (s.profit || 0).toFixed(2).replace('.', ','),
    Math.round(s.gramsUsed || 0)
  ]);
  const csv = '\uFEFF' + [header.join(';'), ...rows.map((r) => r.join(';'))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `vendas-3demix-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  toast('Planilha CSV exportada!');
}

function openPhotoModal(prodId) {
  const p = state.catalog.find((x) => x.id === prodId);
  if (!p) return;
  const src = getProductImage(p);
  if (!src) return;
  const fils = getProductFilaments(p).map((f) => `${getFilament(f.filId).name} (${f.weight}g)`).join(' + ');
  document.getElementById('pmImg').src = src;
  document.getElementById('pmTitle').textContent = p.name;
  document.getElementById('pmSub').textContent = `${fils} • ${p.hours}h${String(p.mins).padStart(2, '0')}`;

  const wrap = document.getElementById('pmGalleryWrap');
  const strip = document.getElementById('pmGalleryStrip');
  const countEl = document.getElementById('pmGalleryCount');
  const gallery = Array.isArray(p.gallery) ? p.gallery.filter((g) => g && g.url) : [];

  if (wrap && strip) {
    if (gallery.length > 1) {
      wrap.classList.remove('hidden');
      if (countEl) countEl.textContent = `${gallery.length} fotos`;
      strip.innerHTML = gallery.map((g, idx) => {
        const safeUrl = String(g.url).replace(/'/g, "\\'");
        return `
          <div class="relative w-16 h-16 rounded-lg overflow-hidden border ${idx === 0 ? 'border-[var(--primary)] ring-2 ring-[var(--primary)]/40' : 'border-[var(--border)]'} bg-white shrink-0">
            <img src="${g.url}" alt="Foto ${idx + 1}" onclick="previewCatalogModalPhoto('${safeUrl}')" title="Clique para ampliar" class="w-full h-full object-contain cursor-pointer" />
            ${idx === 0
              ? '<span class="absolute bottom-0 inset-x-0 bg-[var(--primary)] text-white text-[9px] font-bold text-center leading-tight py-0.5">★ Capa</span>'
              : `<button type="button" onclick="setCatalogProductCover('${p.id}', ${idx})" title="Definir como capa principal" class="absolute bottom-0 inset-x-0 bg-black/75 hover:bg-[var(--primary)] text-white text-[9px] font-bold text-center leading-tight py-0.5 cursor-pointer">★ Capa</button>`}
            <button type="button" onclick="removeCatalogProductPhoto('${p.id}', ${idx})" title="Remover foto da galeria" class="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center leading-none cursor-pointer">✕</button>
          </div>
        `;
      }).join('');
    } else {
      wrap.classList.add('hidden');
      strip.innerHTML = '';
    }
  }

  document.getElementById('photoModal').classList.remove('hidden');
}

function previewCatalogModalPhoto(url) {
  const img = document.getElementById('pmImg');
  if (img && url) img.src = url;
}

function setCatalogProductCover(prodId, idx) {
  const p = state.catalog.find((x) => x.id === prodId);
  if (!p || !Array.isArray(p.gallery) || idx <= 0 || idx >= p.gallery.length) return;
  const [chosen] = p.gallery.splice(idx, 1);
  p.gallery.unshift(chosen);
  persist();
  renderCatalogAndSales();
  if (window._isSignedIn && window._saveVitrineToCloud && window._buildVitrinePayload) {
    window._saveVitrineToCloud(window._buildVitrinePayload(false));
  }
  if (window.logAudit) window.logAudit('update', 'Catálogo', `Alterou a foto de capa de "${p.name}"`);
  openPhotoModal(prodId);
  toast(`★ Foto de capa de "${p.name}" atualizada no Catálogo e na Vitrine!`);
}

function removeCatalogProductPhoto(prodId, idx) {
  const p = state.catalog.find((x) => x.id === prodId);
  if (!p || !Array.isArray(p.gallery) || idx < 0 || idx >= p.gallery.length) return;
  if (!confirm('Remover esta foto da galeria do produto?')) return;
  const [removed] = p.gallery.splice(idx, 1);
  if (removed && removed.path && window._deleteProductMediaFromStorage) {
    window._deleteProductMediaFromStorage(removed.path);
  }
  persist();
  renderCatalogAndSales();
  if (window._isSignedIn && window._saveVitrineToCloud && window._buildVitrinePayload) {
    window._saveVitrineToCloud(window._buildVitrinePayload(false));
  }
  if (p.gallery.length > 0) {
    openPhotoModal(prodId);
  } else {
    closePhotoModal();
  }
  toast('Foto removida da galeria!');
}

function closePhotoModal() { document.getElementById('photoModal').classList.add('hidden'); }

async function uploadProductPhoto(prodId, ev) {
  const file = ev.target && ev.target.files && ev.target.files[0];
  if (!file) return;
  try {
    const rawDataUrl = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error('Falha ao ler imagem'));
      reader.readAsDataURL(file);
    });
    const pPhoto = state.catalog.find((x) => x.id === prodId);
    if (!pPhoto) return;

    const compressed = await compressImageDataUrlToJpeg(rawDataUrl, 960);
    let uploadedToStorage = false;
    if (window._isSignedIn && window._uploadProductMediaToStorage) {
      toast('⏳ Enviando nova foto de capa...');
      const up = await window._uploadProductMediaToStorage(prodId, compressed, 'image');
      if (up && up.ok) {
        if (!Array.isArray(pPhoto.gallery)) pPhoto.gallery = [];
        pPhoto.gallery.unshift({ url: up.url, path: up.path, size: up.size });
        if (pPhoto.gallery.length > MAX_PRODUCT_GALLERY_PHOTOS) {
          const removed = pPhoto.gallery.pop();
          if (removed && removed.path && window._deleteProductMediaFromStorage) {
            window._deleteProductMediaFromStorage(removed.path);
          }
        }
        uploadedToStorage = true;
      }
    }

    if (!uploadedToStorage) {
      const small = await compressImageDataUrlToJpeg(rawDataUrl, 380);
      customImages[prodId] = small;
      saveCustomImages();
      if (window._saveProductImageToCloud) window._saveProductImageToCloud(prodId, small);
    }

    persist();
    if (window._saveVitrineToCloud && window._buildVitrinePayload) {
      window._saveVitrineToCloud(window._buildVitrinePayload(false));
    }
    if (window.logAudit) window.logAudit('update', 'Catálogo', `Atualizou a foto de capa do produto "${pPhoto.name}"`);
    renderCatalogAndSales();
    toast('★ Nova foto de capa atualizada no Catálogo e na Vitrine!');
  } catch (err) {
    toast('Erro ao enviar foto: ' + (err.message || 'tente novamente'));
  } finally {
    if (ev.target) ev.target.value = '';
  }
}

function deleteProduct(prodId) {
  if (window.requireAdmin && !window.requireAdmin('excluir produtos do catálogo')) return;
  const target = state.catalog.find((p) => p.id === prodId);
  if (!confirm(`Remover "${target ? target.name : 'este produto'}" do catálogo?`)) return;
  if (target && window._deleteProductMediaFromStorage) {
    if (Array.isArray(target.gallery)) {
      target.gallery.forEach((g) => { if (g && g.path) window._deleteProductMediaFromStorage(g.path); });
    }
    if (target.video && target.video.path) {
      window._deleteProductMediaFromStorage(target.video.path);
    }
  }
  state.catalog = state.catalog.filter((p) => p.id !== prodId);
  if (editingProductId === prodId) cancelEditMode();
  if (window.logAudit) window.logAudit('delete', 'Catálogo', `Excluiu produto "${target ? target.name : prodId}"`);
  persist();
  renderAll();
  toast('Produto removido.');
}

// =========================================================================
// SALES REGISTRATION & MULTI-COLOR STOCK DEDUCTION
// =========================================================================
function recordSaleFromProduct(p, ch, qty, unitPrice, overrideFilaments) {
  const effectiveProd = (Array.isArray(overrideFilaments) && overrideFilaments.length > 0)
    ? { ...p, filaments: overrideFilaments }
    : p;
  const c = computeCosts(effectiveProd);
  const isMlFree = ch.id.startsWith('ml_') && unitPrice >= 79;
  const fixedFee = isMlFree ? (Number(state.config.mlFreeShipCost) || 19.90) : ch.fixed;
  const fees = unitPrice * (ch.comm / 100) + fixedFee;
  const tax = unitPrice * (state.config.taxRate / 100);
  const profit = (unitPrice - fees - tax - c.total) * qty;

  const filsUsed = getProductFilaments(effectiveProd).map((f) => ({
    filId: f.filId,
    grams: f.weight * qty
  }));
  let totalGrams = 0;
  for (const u of filsUsed) {
    const fil = state.filaments.find((f) => f.id === u.filId);
    if (fil) fil.leftGrams = Math.max(0, fil.leftGrams - u.grams);
    totalGrams += u.grams;
  }

  const saleId = 's_' + Date.now();
  state.sales.unshift({
    id: saleId,
    ts: Date.now(),
    date: new Date().toLocaleDateString('pt-BR'),
    prodName: p.name,
    filId: filsUsed[0].filId,
    filamentsUsed: filsUsed,
    gramsUsed: totalGrams,
    printHours: c.totalHours * qty,
    channelId: ch.id,
    channelName: ch.name,
    qty,
    totalRev: unitPrice * qty,
    profit
  });

  if (window.logAudit) {
    window.logAudit('sale', 'Vendas', `Registrou venda: ${qty}x "${p.name}" via ${ch.name} — Total ${brl(unitPrice * qty)} (lucro ${brl(profit)})`);
  }
  return saleId;
}

function openSaleModal(prodId) {
  activeSaleProductId = prodId;
  const p = state.catalog.find((x) => x.id === prodId);
  if (!p) return;
  document.getElementById('mProdName').textContent = p.name;
  const sel = document.getElementById('mChannel');
  sel.innerHTML = state.config.channels.map((ch) => `<option value="${ch.id}">${escapeHtml(ch.name)}</option>`).join('');
  sel.value = 'shopee';
  document.getElementById('mQty').value = 1;
  updateModalSuggested();
  document.getElementById('saleModal').classList.remove('hidden');
}
function closeSaleModal() { document.getElementById('saleModal').classList.add('hidden'); }

function updateModalSuggested() {
  const p = state.catalog.find((x) => x.id === activeSaleProductId);
  const ch = state.config.channels.find((c) => c.id === document.getElementById('mChannel').value);
  if (!p || !ch) return;
  const c = computeCosts(p);
  const res = computeChannelPrice(c.total, ch, p.margin, { mlFreeShip: Boolean(ch.id && ch.id.startsWith('ml_')) });
  document.getElementById('mPrice').value = res.price.toFixed(2);
  updateModalPreview();
}

function updateModalPreview() {
  const p = state.catalog.find((x) => x.id === activeSaleProductId);
  const ch = state.config.channels.find((c) => c.id === document.getElementById('mChannel').value);
  if (!p || !ch) return;
  const qty = Math.max(1, parseInt(document.getElementById('mQty').value, 10) || 1);
  const unitPrice = parseFloat(document.getElementById('mPrice').value) || 0;
  const c = computeCosts(p);
  const isMlFree = Boolean(ch.id && ch.id.startsWith('ml_')) && unitPrice >= 79;
  const fixedFee = isMlFree ? (Number(state.config.mlFreeShipCost) || 19.90) : ch.fixed;
  const fees = unitPrice * (ch.comm / 100) + fixedFee;
  const tax = unitPrice * (state.config.taxRate / 100);
  const unitProfit = unitPrice - fees - tax - c.total;
  document.getElementById('mTotalVal').textContent = brl(unitPrice * qty);
  document.getElementById('mProfitVal').textContent = brl(unitProfit * qty);
  const deductTxt = getProductFilaments(p)
    .map((f) => `${Math.round(f.weight * qty)}g ${getFilament(f.filId).name.split(' ')[1] || getFilament(f.filId).type}`)
    .join(' + ');
  document.getElementById('mStockDeduct').textContent = deductTxt;
}

function confirmSale() {
  const p = state.catalog.find((x) => x.id === activeSaleProductId);
  const ch = state.config.channels.find((c) => c.id === document.getElementById('mChannel').value);
  if (!p || !ch) return;
  const qty = Math.max(1, parseInt(document.getElementById('mQty').value, 10) || 1);
  const unitPrice = parseFloat(document.getElementById('mPrice').value) || 0;
  recordSaleFromProduct(p, ch, qty, unitPrice);
  persist();
  closeSaleModal();
  renderAll();
  toast('Venda registrada, estoque e horímetro atualizados!');
}

// =========================================================================
// USO PRÓPRIO, OFICINA & PRESENTES/AMOSTRAS (PREÇO DE CUSTO)
// =========================================================================
const INTERNAL_USE_TYPES = {
  uso_proprio: {
    label: '🏠 Uso Próprio',
    fullLabel: '🏠 Uso Próprio / Pessoal',
    badgeCls: 'bg-violet-500/15 text-violet-700 dark:text-violet-300'
  },
  oficina: {
    label: '🔧 Oficina',
    fullLabel: '🔧 Oficina / Equipamento',
    badgeCls: 'bg-sky-500/15 text-sky-700 dark:text-sky-300'
  },
  presente: {
    label: '🎁 Presente / Amostra',
    fullLabel: '🎁 Presente / Amostra / Marketing',
    badgeCls: 'bg-pink-500/15 text-pink-700 dark:text-pink-300'
  }
};

let activeInternalUseItem = null;

function openInternalUseModal(prodId) {
  let item = null;
  if (prodId) {
    const p = state.catalog.find((x) => x.id === prodId);
    if (!p) return;
    item = { ...p, _fromCatalog: true };
  } else {
    const calcItem = getCalcItem();
    item = { id: editingProductId || ('calc_' + Date.now()), ...calcItem, _fromCatalog: false };
  }
  activeInternalUseItem = item;

  document.getElementById('iuProdName').textContent = item.name || 'Peça 3D';
  document.getElementById('iuType').value = 'uso_proprio';
  document.getElementById('iuQty').value = 1;
  document.getElementById('iuNotes').value = '';
  document.getElementById('iuIncludePack').checked = false;
  document.getElementById('iuIncludeLabor').checked = false;
  document.getElementById('iuSendToProd').checked = true;

  const assigneeEl = document.getElementById('iuAssignee');
  if (assigneeEl) {
    const team = (Array.isArray(state.team) ? state.team : []).filter((m) => m && m.active !== false);
    assigneeEl.innerHTML = '<option value="">Sem responsável</option>' + team.map((m) => `<option value="${escapeHtml(m.id)}">${escapeHtml(m.name)}</option>`).join('');
  }

  updateInternalUsePreview();
  document.getElementById('internalUseModal').classList.remove('hidden');
}

function closeInternalUseModal() {
  activeInternalUseItem = null;
  document.getElementById('internalUseModal').classList.add('hidden');
}

function computeInternalUseCost(item, qty, includePack, includeLabor) {
  const c = computeCosts(item);
  const extras = Number(item.extras) || 0;
  const pack = includePack ? (Number(item.pack) || 0) : 0;
  const labor = includeLabor ? c.laborCost : 0;
  const unitCost = c.filCost + c.energyCost + c.machineCost + extras + pack + labor;
  return {
    c,
    unitCost,
    totalCost: unitCost * qty,
    extras,
    pack,
    labor
  };
}

function updateInternalUsePreview() {
  if (!activeInternalUseItem) return;
  const qty = Math.max(1, parseInt(document.getElementById('iuQty').value, 10) || 1);
  const incPack = Boolean(document.getElementById('iuIncludePack').checked);
  const incLabor = Boolean(document.getElementById('iuIncludeLabor').checked);
  const res = computeInternalUseCost(activeInternalUseItem, qty, incPack, incLabor);

  const lines = [
    `• Filamento (+falha): <strong>${brl(res.c.filCost * qty)}</strong> (${Math.round(res.c.totalWeight * qty)}g)`,
    `• Energia CEMIG: <strong>${brl(res.c.energyCost * qty)}</strong>`,
    `• Máquina A1 (depr. + manut.): <strong>${brl(res.c.machineCost * qty)}</strong> (${formatHoursShort(res.c.totalHours * qty)})`
  ];
  if (res.extras > 0) lines.push(`• Acessórios Extras: <strong>${brl(res.extras * qty)}</strong>`);
  if (res.pack > 0) lines.push(`• Embalagem: <strong>${brl(res.pack * qty)}</strong>`);
  if (res.labor > 0) lines.push(`• Mão de Obra: <strong>${brl(res.labor * qty)}</strong>`);

  document.getElementById('iuCostBreakdown').innerHTML = lines.join('<br>');
  document.getElementById('iuTotalCost').textContent = brl(res.totalCost);
}

function confirmInternalUse() {
  if (!activeInternalUseItem) return;
  const item = activeInternalUseItem;
  const typeKey = document.getElementById('iuType').value || 'uso_proprio';
  const typeMeta = INTERNAL_USE_TYPES[typeKey] || INTERNAL_USE_TYPES.uso_proprio;
  const qty = Math.max(1, parseInt(document.getElementById('iuQty').value, 10) || 1);
  const notes = (document.getElementById('iuNotes').value || '').trim();
  const incPack = Boolean(document.getElementById('iuIncludePack').checked);
  const incLabor = Boolean(document.getElementById('iuIncludeLabor').checked);
  const sendToProd = Boolean(document.getElementById('iuSendToProd').checked);
  const assigneeId = document.getElementById('iuAssignee')?.value || '';
  const team = Array.isArray(state.team) ? state.team : [];
  const assignee = assigneeId ? team.find((m) => m.id === assigneeId) : null;

  const res = computeInternalUseCost(item, qty, incPack, incLabor);
  const filsUsed = getProductFilaments(item).map((f) => ({
    filId: f.filId,
    grams: f.weight * qty
  }));

  let totalGrams = 0;
  for (const u of filsUsed) {
    const fil = state.filaments.find((f) => f.id === u.filId);
    if (fil) fil.leftGrams = Math.max(0, fil.leftGrams - u.grams);
    totalGrams += u.grams;
  }

  if (!Array.isArray(state.internalUses)) state.internalUses = [];
  const now = Date.now();
  const nowIso = new Date(now).toISOString();
  const useId = 'iu_' + now;

  const filCostTotal = Math.round(res.c.filCost * qty * 100) / 100;
  const operationalCostTotal = Math.round((res.c.energyCost + res.c.machineCost + res.extras + res.pack + res.labor) * qty * 100) / 100;

  state.internalUses.unshift({
    id: useId,
    ts: now,
    date: new Date(now).toLocaleDateString('pt-BR'),
    type: typeKey,
    typeLabel: typeMeta.label,
    prodId: item.id,
    prodName: item.name,
    filamentsUsed: filsUsed,
    gramsUsed: Math.round(totalGrams),
    printHours: res.c.totalHours * qty,
    qty,
    unitCost: Math.round(res.unitCost * 100) / 100,
    totalCost: Math.round(res.totalCost * 100) / 100,
    filCost: filCostTotal,
    operationalCost: operationalCostTotal,
    completed: !sendToProd,
    reimbursed: false,
    notes,
    assigneeName: assignee ? assignee.name : ''
  });

  if (sendToProd) {
    const orderId = 'o_' + now;
    const orderCode = 'INT-' + String(now).slice(-4);
    state.orders.unshift({
      id: orderId,
      orderCode,
      createdAt: nowIso,
      stageEnteredAt: now,
      status: 'afazer',
      isInternalUse: true,
      internalUseType: typeKey,
      internalUseId: useId,
      saleRecorded: true,
      paymentStatus: 'interno',
      client: typeMeta.label,
      whatsapp: '',
      prodId: item.id,
      prodName: item.name,
      channelId: 'interno',
      channelName: typeMeta.label,
      qty,
      unitPrice: Math.round(res.unitCost * 100) / 100,
      deadline: '',
      notes: notes || `${typeMeta.fullLabel} — Preço de custo`,
      assigneeId: assignee ? assignee.id : '',
      assigneeName: assignee ? assignee.name : '',
      observations: []
    });

    // Avisa o grupo interno 3DEMIX EQUIPE e, se houver responsável atribuído, também no privado dele
    if (window.pushSystemNotification) {
      const msg = `${typeMeta.label} *— Nova Impressão Interna (#${orderCode})*\nPeça: *${qty}x ${item.name}*\n💰 Custo real: ${brl(res.totalCost)} (${Math.round(totalGrams)}g • ${formatHoursShort(res.c.totalHours * qty)})${assignee ? `\n👤 Responsável: ${assignee.name}` : ''}${notes ? `\n📝 Obs.: ${notes}` : ''}`;
      const waTargets = assignee && assignee.whatsapp
        ? [{ name: assignee.name, phone: assignee.whatsapp, message: msg }]
        : [];
      window.pushSystemNotification({
        eventKey: `internal_use_${useId}`,
        title: `${typeMeta.label}: ${qty}x ${item.name}`,
        body: `Custo real ${brl(res.totalCost)} • Enviado para "A Fazer" na Produção.`,
        category: 'producao',
        priority: 'info',
        entityType: 'order',
        entityId: orderId,
        whatsappGroupMessage: msg,
        whatsappTargets: waTargets
      });
    }
  }

  if (window.logAudit) {
    window.logAudit('create', 'Uso Interno', `Registrou ${typeMeta.label}: ${qty}x "${item.name}" — Custo real ${brl(res.totalCost)} (Luz+A1: ${brl(operationalCostTotal)})${sendToProd ? ' (enviado p/ Produção)' : ''}`);
  }

  persist();
  closeInternalUseModal();
  renderAll();
  toast(sendToProd
    ? `${typeMeta.label}: "${item.name}" enviada para a Produção (A Fazer)! Luz+A1 (${brl(operationalCostTotal)}) abaterá no caixa ao concluir.`
    : `${typeMeta.label}: "${item.name}" registrada! Estoque atualizado e Luz+A1 (${brl(operationalCostTotal)}) abatido no Fluxo de Caixa.`);
}

function toggleInternalUseReimbursed(useId) {
  if (!Array.isArray(state.internalUses)) return;
  const rec = state.internalUses.find((u) => u.id === useId);
  if (!rec) return;
  rec.reimbursed = !rec.reimbursed;
  persist();
  renderAll();
  toast(rec.reimbursed
    ? `💰 "${rec.prodName}" marcado como Reposto/Pago (não abate mais do Fluxo de Caixa).`
    : `↩️ "${rec.prodName}" voltou a abater o custo operacional no Fluxo de Caixa.`);
}

function deleteInternalUse(useId) {
  if (window.requireAdmin && !window.requireAdmin('estornar registros de uso interno')) return;
  if (!Array.isArray(state.internalUses)) return;
  const rec = state.internalUses.find((u) => u.id === useId);
  if (!rec) return;
  if (!confirm(`Estornar ${rec.typeLabel} de "${rec.prodName}" e devolver ${rec.gramsUsed}g ao estoque?`)) return;

  if (Array.isArray(rec.filamentsUsed)) {
    for (const u of rec.filamentsUsed) {
      const fil = state.filaments.find((f) => f.id === u.filId);
      if (fil) fil.leftGrams = Math.min(fil.totalGrams || 1000, fil.leftGrams + u.grams);
    }
  }
  state.internalUses = state.internalUses.filter((u) => u.id !== useId);
  if (window.logAudit) window.logAudit('delete', 'Uso Interno', `Estornou ${rec.typeLabel}: ${rec.qty}x "${rec.prodName}"`);
  persist();
  renderAll();
  toast('Registro de uso interno estornado e filamento devolvido ao estoque!');
}

function isInternalUseCompleted(u) {
  if (!u) return false;
  if (typeof u.completed === 'boolean') return u.completed;
  const linkedOrder = (Array.isArray(state.orders) ? state.orders : []).find((o) => o && o.internalUseId === u.id);
  if (linkedOrder) return linkedOrder.status === 'enviado';
  return true;
}

function getInternalUseOperationalCost(u) {
  if (!u) return 0;
  if (typeof u.operationalCost === 'number' && Number.isFinite(u.operationalCost)) {
    return Math.max(0, u.operationalCost);
  }
  const qty = Math.max(1, Number(u.qty) || 1);
  const p = state.catalog.find((x) => x.id === u.prodId)
    || state.catalog.find((x) => x.name && u.prodName && x.name.toLowerCase() === String(u.prodName).toLowerCase());
  if (p) {
    const c = computeCosts(p);
    return Math.round((c.energyCost + c.machineCost + (Number(p.extras) || 0)) * qty * 100) / 100;
  }
  const hrs = Math.max(0, Number(u.printHours) || 0);
  const marginPct = state.config.energyMarginPct !== undefined && state.config.energyMarginPct !== null
    ? Math.max(0, Number(state.config.energyMarginPct) || 0)
    : 30;
  const est = hrs * (getDepRate() + (Number(state.config.maintPerHour) || 0) + 0.1 * getKwhRate() * (1 + marginPct / 100));
  return Math.round(est * 100) / 100;
}

function renderInternalUsesTable() {
  const body = document.getElementById('internalUsesBody');
  const countEl = document.getElementById('internalUsesCountBadge');
  const totalsEl = document.getElementById('internalUsesTotalsBadge');
  if (!body) return;

  const list = Array.isArray(state.internalUses) ? state.internalUses : [];
  if (countEl) countEl.textContent = `(${list.length})`;

  if (totalsEl) {
    const sums = { uso_proprio: 0, oficina: 0, presente: 0 };
    list.forEach((u) => {
      const k = INTERNAL_USE_TYPES[u.type] ? u.type : 'uso_proprio';
      sums[k] += Number(u.totalCost) || 0;
    });
    const badges = [];
    if (sums.uso_proprio > 0) badges.push(`<span class="px-2 py-1 rounded-lg bg-violet-500/15 text-violet-700 dark:text-violet-300">🏠 ${brl(sums.uso_proprio)}</span>`);
    if (sums.oficina > 0) badges.push(`<span class="px-2 py-1 rounded-lg bg-sky-500/15 text-sky-700 dark:text-sky-300">🔧 ${brl(sums.oficina)}</span>`);
    if (sums.presente > 0) badges.push(`<span class="px-2 py-1 rounded-lg bg-pink-500/15 text-pink-700 dark:text-pink-300">🎁 ${brl(sums.presente)}</span>`);
    totalsEl.innerHTML = badges.join('');
  }

  if (list.length === 0) {
    body.innerHTML = `<tr><td colspan="7" class="py-6 text-center text-[var(--muted-foreground)]">Nenhum registro de Uso Próprio, Oficina ou Presente/Amostra ainda.</td></tr>`;
    return;
  }

  body.innerHTML = list.map((u) => {
    const meta = INTERNAL_USE_TYPES[u.type] || INTERNAL_USE_TYPES.uso_proprio;
    const opCost = getInternalUseOperationalCost(u);
    const done = isInternalUseCompleted(u);
    const statusPill = u.reimbursed
      ? '<span class="px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">✅ Reposto</span>'
      : (!done
        ? '<span class="px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300">⏳ Na Produção</span>'
        : '<span class="px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-sky-500/15 text-sky-700 dark:text-sky-300">📉 Luz+A1 no Caixa</span>');
    return `
      <tr>
        <td class="py-2 pr-3 text-[var(--muted-foreground)]">${escapeHtml(u.date || '')}</td>
        <td class="py-2 px-2 font-semibold">
          <div class="flex flex-wrap items-center gap-1.5">
            <span>${escapeHtml(u.prodName)}</span>
            ${statusPill}
          </div>
          ${u.notes ? `<div class="text-[10px] font-normal text-[var(--muted-foreground)]">${escapeHtml(u.notes)}</div>` : ''}
        </td>
        <td class="py-2 px-2 whitespace-nowrap"><span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${meta.badgeCls}">${meta.label}</span></td>
        <td class="py-2 px-2 text-right">${u.qty}</td>
        <td class="py-2 px-2 text-right text-[var(--muted-foreground)]">${Math.round(u.gramsUsed || 0)}g</td>
        <td class="py-2 px-2 text-right">
          <div class="font-bold text-[var(--foreground)]">${brl(u.totalCost)}</div>
          ${opCost > 0 ? `<div class="text-[10px] text-[var(--muted-foreground)]">Luz+A1: ${brl(opCost)}</div>` : ''}
        </td>
        <td class="py-2 pl-2 text-right whitespace-nowrap space-x-2">
          <button type="button" onclick="toggleInternalUseReimbursed('${u.id}')" title="${u.reimbursed ? 'Desmarcar reposição' : 'Marcar que você repôs o custo no caixa da loja'}" class="text-xs font-semibold ${u.reimbursed ? 'text-[var(--muted-foreground)]' : 'text-emerald-600 dark:text-emerald-400'} hover:underline cursor-pointer">${u.reimbursed ? '↩️ Desfazer' : '💰 Reposto'}</button>
          <button type="button" onclick="deleteInternalUse('${u.id}')" class="text-xs text-[var(--error)] hover:underline cursor-pointer">Estornar</button>
        </td>
      </tr>
    `;
  }).join('');
}

function deleteSale(saleId) {
  if (window.requireAdmin && !window.requireAdmin('estornar vendas')) return;
  const sale = state.sales.find((s) => s.id === saleId);
  if (!sale) return;
  if (Array.isArray(sale.filamentsUsed) && sale.filamentsUsed.length > 0) {
    for (const u of sale.filamentsUsed) {
      const fil = state.filaments.find((f) => f.id === u.filId);
      if (fil) fil.leftGrams = Math.min(fil.totalGrams, fil.leftGrams + u.grams);
    }
  } else {
    const fil = state.filaments.find((f) => f.id === sale.filId);
    if (fil) fil.leftGrams = Math.min(fil.totalGrams, fil.leftGrams + (sale.gramsUsed || 0));
  }
  state.sales = state.sales.filter((s) => s.id !== saleId);
  if (window.logAudit) {
    window.logAudit('delete', 'Vendas', `Estornou venda: ${sale.qty}x "${sale.prodName}" (${brl(sale.totalRev)})`);
  }
  persist();
  renderAll();
  toast('Venda estornada e filamento devolvido ao estoque.');
}

// =========================================================================
// TAB 4: FILA DE PRODUÇÃO / PEDIDOS (KANBAN DRAG & DROP + MONITOR + PRAZOS)
// =========================================================================
const ORDER_STAGES = [
  { id: 'afazer', label: 'A Fazer', color: 'var(--muted-foreground)', prev: null, next: 'imprimindo', nextLabel: '▶ Imprimir' },
  { id: 'imprimindo', label: 'Imprimindo', color: 'var(--chart-1)', prev: 'afazer', next: 'embalando', nextLabel: '📦 Embalar' },
  { id: 'embalando', label: 'Embalando', color: 'var(--warning)', prev: 'imprimindo', next: 'enviado', nextLabel: '✓ Enviar & Vender' },
  { id: 'enviado', label: 'Enviado', color: 'var(--success)', prev: 'embalando', next: null, nextLabel: '' }
];

function formatLocalDateISO(dateObj) {
  const d = dateObj instanceof Date ? dateObj : new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function toggleProductVitrine(prodId) {
  const p = state.catalog.find((x) => x.id === prodId);
  if (!p) return;
  p.hiddenFromVitrine = !p.hiddenFromVitrine;
  if (window.logAudit) {
    window.logAudit('update', 'Catálogo', `${p.hiddenFromVitrine ? 'Ocultou' : 'Mostrou'} "${p.name}" na vitrine 3demix.com.br`);
  }
  persist();
  renderAll();
  toast(p.hiddenFromVitrine
    ? `"${p.name}" ocultado da vitrine 3demix.com.br.`
    : `"${p.name}" agora aparece na vitrine 3demix.com.br!`);
}

function normalizeCustomerPhoneKey(phone) {
  let digits = String(phone || '').replace(/\D/g, '');
  if (digits.length >= 12 && digits.startsWith('55')) {
    digits = digits.slice(2);
  }
  return digits.length >= 10 ? digits : '';
}

function upsertCustomer(name, phone, email) {
  const cleanName = String(name || '').trim();
  const cleanPhone = String(phone || '').trim();
  const cleanEmail = String(email || '').trim().toLowerCase();
  const phoneKey = normalizeCustomerPhoneKey(cleanPhone);
  if ((!cleanName || cleanName === 'Cliente sem nome') && !phoneKey && !cleanEmail) return;
  if (!Array.isArray(state.customers)) state.customers = [];

  // Chave primária: número de telefone normalizado (DDD + número); fallback por e-mail ou nome exato
  let existing = phoneKey
    ? state.customers.find((c) => normalizeCustomerPhoneKey(c.phone) === phoneKey)
    : null;
  if (!existing && cleanEmail) {
    existing = state.customers.find((c) => String(c.email || '').trim().toLowerCase() === cleanEmail);
  }
  if (!existing && cleanName && cleanName !== 'Cliente sem nome') {
    existing = state.customers.find((c) => {
      const sameName = String(c.name || '').trim().toLowerCase() === cleanName.toLowerCase();
      if (!sameName) return false;
      const existingPhoneKey = normalizeCustomerPhoneKey(c.phone);
      return !phoneKey || !existingPhoneKey || existingPhoneKey === phoneKey;
    });
  }

  if (existing) {
    if (cleanPhone) existing.phone = cleanPhone;
    if (cleanEmail && !existing.email) existing.email = cleanEmail;
    if (cleanName && cleanName !== 'Cliente sem nome' && cleanName.length > String(existing.name || '').length) {
      existing.name = cleanName;
    }
    existing.ordersCount = (existing.ordersCount || 0) + 1;
    existing.lastOrderAt = Date.now();
  } else {
    state.customers.unshift({
      id: 'cli_' + Date.now(),
      name: cleanName || cleanPhone || cleanEmail,
      phone: cleanPhone,
      email: cleanEmail,
      ordersCount: 1,
      lastOrderAt: Date.now()
    });
  }
  if (typeof pruneProspectsAgainstCustomers === 'function') pruneProspectsAgainstCustomers();
}

function autofillCustomerPhone() {
  const name = (document.getElementById('oClient')?.value || '').trim().toLowerCase();
  if (!name || !Array.isArray(state.customers)) return;
  const found = state.customers.find((c) => c.name.toLowerCase() === name);
  if (found && found.phone) {
    document.getElementById('oWhatsapp').value = found.phone;
  }
}

function openOrderModal() {
  const prodSel = document.getElementById('oProduct');
  prodSel.innerHTML = state.catalog.map((p) => `<option value="${p.id}">${escapeHtml(p.name)}</option>`).join('');
  const chSel = document.getElementById('oChannel');
  chSel.innerHTML = state.config.channels.map((ch) => `<option value="${ch.id}">${escapeHtml(ch.name)}</option>`).join('');
  chSel.value = 'pix';
  const dl = document.getElementById('customersDatalist');
  if (dl) {
    dl.innerHTML = (state.customers || []).map((c) => `<option value="${escapeHtml(c.name)}"></option>`).join('');
  }
  const assigneeSel = document.getElementById('oAssignee');
  if (assigneeSel) {
    const team = Array.isArray(state.team) ? state.team.filter((m) => m.active !== false) : [];
    const activeOp = window.getActiveOperator ? window.getActiveOperator() : null;
    assigneeSel.innerHTML = '<option value="">Sem responsável definido</option>' + team.map((m) => `<option value="${escapeHtml(m.id)}">${escapeHtml(m.name)} (${escapeHtml(m.role || 'Equipe')})</option>`).join('');
    assigneeSel.value = activeOp && activeOp.id ? activeOp.id : '';
  }
  document.getElementById('oClient').value = '';
  document.getElementById('oWhatsapp').value = '';
  document.getElementById('oQty').value = 1;
  document.getElementById('oNotes').value = '';
  const d = new Date(Date.now() + 2 * 86400 * 1000);
  document.getElementById('oDeadline').value = formatLocalDateISO(d);
  updateOrderSuggestedPrice();
  document.getElementById('orderModal').classList.remove('hidden');
}
function closeOrderModal() { document.getElementById('orderModal').classList.add('hidden'); }

// ---- Editar Pedido na Produção (Filamento/Cor, Qtd, Preço, Prazo, Obs) ----
let editingOrderId = null;
let editOrderFilamentRows = [];

function getOrderFilaments(o) {
  if (!o) return [];
  if (Array.isArray(o.filaments) && o.filaments.length > 0) {
    return o.filaments.map((f) => ({ filId: f.filId, weight: Math.max(1, Number(f.weight) || 1) }));
  }
  const p = state.catalog.find((x) => x.id === o.prodId)
    || state.catalog.find((x) => x.name && o.prodName && x.name.toLowerCase() === String(o.prodName).toLowerCase());
  if (p) {
    return getProductFilaments(p).map((f) => ({ filId: f.filId, weight: Math.max(1, Number(f.weight) || 1) }));
  }
  const def = getDefaultFilament();
  return def ? [{ filId: def.id, weight: 50 }] : [];
}

function openEditOrderModal(orderId) {
  const o = state.orders.find((x) => x.id === orderId);
  if (!o) return;
  editingOrderId = o.id;
  editOrderFilamentRows = getOrderFilaments(o).map((f) => ({ ...f }));
  if (editOrderFilamentRows.length === 0) {
    const def = getDefaultFilament();
    if (def) editOrderFilamentRows.push({ filId: def.id, weight: 50 });
  }

  const codeLabel = o.orderCode ? `#${o.orderCode} • ` : '';
  document.getElementById('eoSubtitle').textContent = `${codeLabel}${o.prodName || 'Peça 3D'}`;
  document.getElementById('eoClient').value = o.client || '';
  document.getElementById('eoWhatsapp').value = o.whatsapp || '';
  document.getElementById('eoQty').value = Math.max(1, Number(o.qty) || 1);
  document.getElementById('eoPrice').value = Number(o.unitPrice || 0).toFixed(2);
  document.getElementById('eoDeadline').value = o.deadline || '';
  document.getElementById('eoNotes').value = o.notes || '';

  const hintEl = document.getElementById('eoStockHint');
  if (hintEl) {
    hintEl.textContent = (o.isInternalUse || o.saleRecorded)
      ? '♻️ Este pedido já teve baixa de estoque: se você trocar o filamento ou a quantidade, os gramas do rolo antigo serão devolvidos e descontados do novo automaticamente.'
      : '💡 O filamento escolhido aqui será o descontado do estoque quando o pedido for concluído.';
  }

  renderEditOrderFilamentsUI();
  document.getElementById('editOrderModal').classList.remove('hidden');
}

function closeEditOrderModal() {
  editingOrderId = null;
  editOrderFilamentRows = [];
  document.getElementById('editOrderModal').classList.add('hidden');
}

function renderEditOrderFilamentsUI() {
  const wrap = document.getElementById('eoFilamentsList');
  if (!wrap) return;
  const opts = state.filaments.map((f) => `<option value="${f.id}">${escapeHtml(f.name)} (${Math.round(f.leftGrams || 0)}g)</option>`).join('');
  wrap.innerHTML = editOrderFilamentRows.map((row, idx) => {
    const fil = getFilament(row.filId);
    return `
      <div class="flex items-center gap-2">
        <span class="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0" style="background:${fil.color || '#94a3b8'}"></span>
        <select onchange="updateEditOrderFilamentRow(${idx}, 'filId', this.value)" class="flex-1 min-w-0 px-2.5 py-1.5 rounded-xl bg-[var(--card)] border border-[var(--border)] text-xs">
          ${opts.replace(`value="${row.filId}"`, `value="${row.filId}" selected`)}
        </select>
        <div class="flex items-center gap-1 shrink-0">
          <input type="number" min="1" step="1" value="${Math.round(row.weight || 1)}" oninput="updateEditOrderFilamentRow(${idx}, 'weight', this.value)" class="w-16 px-2 py-1.5 rounded-xl bg-[var(--card)] border border-[var(--border)] text-xs text-right tabular-nums" />
          <span class="text-[11px] text-[var(--muted-foreground)]">g</span>
        </div>
        ${editOrderFilamentRows.length > 1
          ? `<button type="button" onclick="removeEditOrderFilamentRow(${idx})" class="text-[var(--error)] hover:opacity-80 cursor-pointer font-bold px-1">✕</button>`
          : ''}
      </div>
    `;
  }).join('');
}

function addEditOrderFilamentRow() {
  if (editOrderFilamentRows.length >= 4) {
    toast('Máximo de 4 cores (AMS Lite) por pedido.');
    return;
  }
  const usedIds = new Set(editOrderFilamentRows.map((r) => r.filId));
  const next = state.filaments.find((f) => !usedIds.has(f.id)) || getDefaultFilament();
  if (!next) return;
  editOrderFilamentRows.push({ filId: next.id, weight: 20 });
  renderEditOrderFilamentsUI();
}

function removeEditOrderFilamentRow(idx) {
  if (editOrderFilamentRows.length <= 1) return;
  editOrderFilamentRows.splice(idx, 1);
  renderEditOrderFilamentsUI();
}

function updateEditOrderFilamentRow(idx, field, val) {
  if (!editOrderFilamentRows[idx]) return;
  if (field === 'weight') {
    editOrderFilamentRows[idx].weight = Math.max(1, parseFloat(val) || 1);
  } else {
    editOrderFilamentRows[idx][field] = val;
    renderEditOrderFilamentsUI();
  }
}

function saveEditOrder() {
  const o = state.orders.find((x) => x.id === editingOrderId);
  if (!o) return;

  const prevQty = Math.max(1, Number(o.qty) || 1);
  const prevFilaments = getOrderFilaments(o);

  const newClient = (document.getElementById('eoClient').value || '').trim() || o.client;
  const newWhatsapp = (document.getElementById('eoWhatsapp').value || '').trim();
  const newQty = Math.max(1, parseInt(document.getElementById('eoQty').value, 10) || 1);
  const newPrice = Math.max(0, parseFloat(document.getElementById('eoPrice').value) || 0);
  const newDeadline = document.getElementById('eoDeadline').value || '';
  const newNotes = (document.getElementById('eoNotes').value || '').trim();
  const newFilaments = editOrderFilamentRows
    .filter((r) => r && r.filId)
    .map((r) => ({ filId: r.filId, weight: Math.max(1, Math.round(Number(r.weight) || 1)) }));

  // Reconcilia estoque se o pedido já teve baixa (Uso Interno ou Venda já registrada)
  const hadStockDeducted = Boolean(o.isInternalUse || o.saleRecorded);
  if (hadStockDeducted && newFilaments.length > 0) {
    // 1. Devolve gramas antigos ao estoque
    let oldUsed = prevFilaments.map((f) => ({ filId: f.filId, grams: f.weight * prevQty }));
    let linkedInternal = null;
    let linkedSale = null;

    if (o.isInternalUse && o.internalUseId && Array.isArray(state.internalUses)) {
      linkedInternal = state.internalUses.find((u) => u.id === o.internalUseId);
      if (linkedInternal && Array.isArray(linkedInternal.filamentsUsed) && linkedInternal.filamentsUsed.length > 0) {
        oldUsed = linkedInternal.filamentsUsed;
      }
    } else if (o.saleId && Array.isArray(state.sales)) {
      linkedSale = state.sales.find((s) => s.id === o.saleId);
      if (linkedSale && Array.isArray(linkedSale.filamentsUsed) && linkedSale.filamentsUsed.length > 0) {
        oldUsed = linkedSale.filamentsUsed;
      }
    }

    for (const u of oldUsed) {
      const fil = state.filaments.find((f) => f.id === u.filId);
      if (fil) fil.leftGrams = Math.min(fil.totalGrams || 1000, (fil.leftGrams || 0) + (Number(u.grams) || 0));
    }

    // 2. Desconta gramas novos do estoque
    const newUsed = newFilaments.map((f) => ({ filId: f.filId, grams: f.weight * newQty }));
    let newTotalGrams = 0;
    for (const u of newUsed) {
      const fil = state.filaments.find((f) => f.id === u.filId);
      if (fil) fil.leftGrams = Math.max(0, (fil.leftGrams || 0) - u.grams);
      newTotalGrams += u.grams;
    }

    if (linkedInternal) {
      linkedInternal.filamentsUsed = newUsed;
      linkedInternal.gramsUsed = Math.round(newTotalGrams);
      linkedInternal.qty = newQty;
      linkedInternal.unitCost = newPrice;
      linkedInternal.totalCost = Math.round(newPrice * newQty * 100) / 100;
      linkedInternal.notes = newNotes;
    }
    if (linkedSale) {
      linkedSale.filId = newUsed[0].filId;
      linkedSale.filamentsUsed = newUsed;
      linkedSale.gramsUsed = Math.round(newTotalGrams);
      linkedSale.qty = newQty;
      linkedSale.totalRev = newPrice * newQty;
    }
  }

  o.client = newClient;
  o.whatsapp = newWhatsapp;
  o.qty = newQty;
  o.unitPrice = newPrice;
  o.deadline = newDeadline;
  o.notes = newNotes;
  if (newFilaments.length > 0) o.filaments = newFilaments;

  if (window.logAudit) {
    const filNames = newFilaments.map((f) => `${getFilament(f.filId).name} (${f.weight}g)`).join(' + ');
    window.logAudit('update', 'Produção', `Editou pedido de ${o.client} (${o.qty}x ${o.prodName}): ${filNames}`);
  }

  persist();
  closeEditOrderModal();
  renderAll();
  toast(hadStockDeducted
    ? '✅ Pedido atualizado e estoque de filamentos ajustado automaticamente!'
    : '✅ Pedido atualizado na Produção!');
}

function updateOrderSuggestedPrice() {
  const p = state.catalog.find((x) => x.id === document.getElementById('oProduct').value);
  const ch = state.config.channels.find((c) => c.id === document.getElementById('oChannel').value);
  if (!p || !ch) return;
  const c = computeCosts(p);
  const res = computeChannelPrice(c.total, ch, p.margin);
  document.getElementById('oPrice').value = res.price.toFixed(2);
}

function confirmAddOrder() {
  const client = document.getElementById('oClient').value.trim() || 'Cliente sem nome';
  const whatsapp = document.getElementById('oWhatsapp').value.trim();
  const prodId = document.getElementById('oProduct').value;
  const p = state.catalog.find((x) => x.id === prodId);
  const channelId = document.getElementById('oChannel').value;
  const ch = state.config.channels.find((c) => c.id === channelId);
  const qty = Math.max(1, parseInt(document.getElementById('oQty').value, 10) || 1);
  const unitPrice = parseFloat(document.getElementById('oPrice').value) || 0;
  const deadline = document.getElementById('oDeadline').value;
  const notes = document.getElementById('oNotes').value.trim();
  const assigneeId = document.getElementById('oAssignee')?.value || '';
  const assigneeObj = assigneeId && Array.isArray(state.team) ? state.team.find((m) => m.id === assigneeId) : null;
  const assigneeName = assigneeObj ? assigneeObj.name : '';

  if (!p || !ch) return;
  const nowIso = new Date().toISOString();
  const op = window.getActiveOperator ? window.getActiveOperator() : null;
  const newOrder = {
    id: 'o_' + Date.now(),
    status: 'afazer',
    client,
    whatsapp,
    prodId: p.id,
    prodName: p.name,
    channelId: ch.id,
    channelName: ch.name,
    qty,
    unitPrice,
    deadline,
    notes,
    assigneeId,
    assigneeName,
    observations: [],
    stageEnteredAt: nowIso,
    stageHistory: [{ stage: 'afazer', at: nowIso, by: op ? op.name : 'Equipe' }],
    saleRecorded: false,
    createdAt: Date.now()
  };
  state.orders.unshift(newOrder);
  upsertCustomer(client, whatsapp);
  if (window.logAudit) {
    window.logAudit('create', 'Produção', `Incluiu pedido: ${qty}x "${p.name}" para ${client} (${brl(unitPrice * qty)}${deadline ? `, prazo ${deadline.split('-').reverse().join('/')}` : ''})`);
  }
  if (window.pushSystemNotification) {
    const newOrderMsg = `🛍️ *Novo Pedido Cadastrado — 3DEMIX*\nCliente: *${client}*\nPeça: ${qty}x ${p.name} (${brl(unitPrice * qty)})${assigneeName ? `\n👤 Responsável: *${assigneeName}*` : '\n👤 Sem responsável'}${deadline ? `\n📅 Prazo: ${deadline.split('-').reverse().join('/')}` : ''}\n✍️ Por: ${op ? op.name : 'Painel'}`;
    window.pushSystemNotification({
      eventKey: `order_new_${newOrder.id}`,
      severity: 'important',
      category: 'pedido',
      title: `Novo pedido cadastrado: ${client}`,
      body: `${qty}x ${p.name} (${brl(unitPrice * qty)})${assigneeName ? ` • Resp.: ${assigneeName}` : ' • Sem responsável'}`,
      targetAudience: assigneeId ? `member:${assigneeId}` : 'all',
      entityType: 'order',
      entityId: newOrder.id,
      origin: op ? op.name : 'Painel',
      whatsappGroupMessage: newOrderMsg,
      whatsappTargets: assigneeObj && assigneeObj.whatsapp ? [{
        name: assigneeObj.name,
        phone: assigneeObj.whatsapp,
        message: `🛍️ *Novo Pedido Atribuído a Você — 3DEMIX*\nCliente: *${client}*\nPeça: ${qty}x ${p.name} (${brl(unitPrice * qty)})${deadline ? `\n📅 Prazo: ${deadline.split('-').reverse().join('/')}` : ''}`
      }] : [],
    });
  }
  persist();
  closeOrderModal();
  renderAll();
  toast('Pedido adicionado à fila de produção!');
}

function notifyOrderWhatsApp(orderId) {
  const o = state.orders.find((x) => x.id === orderId);
  if (!o) return;
  const firstName = String(o.client || 'Cliente').split(' ')[0];
  const codeLabel = o.orderCode ? ` #${o.orderCode}` : '';
  let msg = '';
  if (o.status === 'imprimindo') {
    msg = `Olá ${firstName}! 🖨️ Passando para avisar que sua peça do pedido${codeLabel} (*${o.prodName}*) está na impressora 3D aqui na *3DEMIX*!\n🔗 Acompanhe seu pedido em tempo real: https://3demix.com.br`;
  } else if (o.status === 'embalando') {
    msg = `Olá ${firstName}! 📦 Sua peça do pedido${codeLabel} (*${o.prodName}*) ficou pronta e já está sendo embalada com carinho na *3DEMIX*! Em breve combinamos a retirada/envio.\n🔗 Acompanhe seu pedido em tempo real: https://3demix.com.br`;
  } else if (o.status === 'enviado') {
    msg = `Olá ${firstName}! ✅ Seu pedido${codeLabel} (*${o.prodName}*) foi enviado/entregue! Muito obrigado por escolher a *3DEMIX*. Avalie seu pedido ⭐\n🔗 Acompanhe e avalie em: https://3demix.com.br`;
  } else {
    msg = `Olá ${firstName}! ✨ Seu pedido${codeLabel} (*${o.qty}x ${o.prodName}*) já está registrado na *3DEMIX* (*A Fazer*)!\n⚠️ Lembrete: sua peça entra em produção assim que recebermos o comprovante do PIX por aqui.\n🔗 Acompanhe seu pedido em tempo real: https://3demix.com.br`;
  }
  const waDigits = String(o.whatsapp || '').replace(/\D/g, '');
  if (waDigits.length >= 10 && window._enqueueInternalWhatsApp) {
    const targetPhone = waDigits.startsWith('55') ? waDigits : '55' + waDigits;
    const draftId = `wa_btn_${String(o.id).replace(/[^a-zA-Z0-9_-]/g, '')}_${Date.now()}`;
    window._enqueueInternalWhatsApp({
      draftId,
      targetType: 'private',
      targetPhone,
      targetName: o.client || 'Cliente',
      title: `Aviso manual${codeLabel} — ${o.status}`,
      message: msg,
      stage: o.status || 'afazer',
      orderId: o.storeOrderId || o.id,
    });
    toast(`🤖 Aviso enviado para a fila do Robô WhatsApp (${o.client})!`);
  } else if (waDigits.length < 10) {
    copyTextToClipboard(msg, 'Pedido sem WhatsApp com DDD cadastrado. Mensagem copiada!');
  } else {
    const full = waDigits.startsWith('55') ? waDigits : '55' + waDigits;
    window.open(`https://wa.me/${full}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  }
}

function deleteCustomer(custId) {
  const target = (state.customers || []).find((c) => c.id === custId);
  if (!confirm(`Remover "${target ? target.name : 'este cliente'}" da lista?`)) return;
  state.customers = (state.customers || []).filter((c) => c.id !== custId);
  if (window.logAudit) window.logAudit('delete', 'Clientes', `Excluiu cliente "${target ? target.name : custId}"`);
  persist();
  renderProductionBoard();
  toast('Cliente removido.');
}

let editingCustomerId = null;

function openCustomerModal(custId) {
  editingCustomerId = custId || null;
  const titleEl = document.getElementById('customerModalTitle');
  const nameEl = document.getElementById('custName');
  const phoneEl = document.getElementById('custPhone');
  const emailEl = document.getElementById('custEmail');
  const notesEl = document.getElementById('custNotes');

  if (editingCustomerId) {
    const existing = (state.customers || []).find((c) => c.id === editingCustomerId);
    if (!existing) return;
    if (titleEl) titleEl.textContent = '✏️ Editar Cliente';
    if (nameEl) nameEl.value = existing.name || '';
    if (phoneEl) phoneEl.value = existing.phone || '';
    if (emailEl) emailEl.value = existing.email || '';
    if (notesEl) notesEl.value = existing.notes || '';
  } else {
    if (titleEl) titleEl.textContent = '👤 Novo Cliente';
    if (nameEl) nameEl.value = '';
    if (phoneEl) phoneEl.value = '';
    if (emailEl) emailEl.value = '';
    if (notesEl) notesEl.value = '';
  }

  const modal = document.getElementById('customerModal');
  if (modal) modal.classList.remove('hidden');
  if (nameEl) setTimeout(() => nameEl.focus(), 50);
}

function closeCustomerModal() {
  editingCustomerId = null;
  const modal = document.getElementById('customerModal');
  if (modal) modal.classList.add('hidden');
}

function confirmSaveCustomer() {
  const name = (document.getElementById('custName')?.value || '').trim();
  const phone = (document.getElementById('custPhone')?.value || '').trim();
  const email = (document.getElementById('custEmail')?.value || '').trim().toLowerCase();
  const notes = (document.getElementById('custNotes')?.value || '').trim();
  if (!name) {
    toast('Informe o nome do cliente.');
    return;
  }

  if (!Array.isArray(state.customers)) state.customers = [];

  if (editingCustomerId) {
    const existing = state.customers.find((c) => c.id === editingCustomerId);
    if (existing) {
      existing.name = name;
      existing.phone = phone;
      existing.email = email;
      existing.notes = notes;
    }
    if (window.logAudit) window.logAudit('update', 'Clientes', `Alterou cliente "${name}"${phone ? ` (${phone})` : ''}`);
    toast(`Cliente "${name}" atualizado!`);
  } else {
    state.customers.unshift({
      id: 'cust_' + Date.now(),
      name,
      phone,
      email,
      notes,
      ordersCount: 0,
      lastOrderAt: Date.now()
    });
    if (window.logAudit) window.logAudit('create', 'Clientes', `Cadastrou cliente "${name}"${phone ? ` (${phone})` : ''}`);
    toast(`Cliente "${name}" cadastrado!`);
  }

  if (typeof pruneProspectsAgainstCustomers === 'function') pruneProspectsAgainstCustomers();
  persist();
  renderCustomersCrm();
  if (typeof renderProspectsList === 'function') renderProspectsList();
  closeCustomerModal();
}

let customersFilterMode = 'ALL';

function setCustomersFilter(mode) {
  customersFilterMode = mode || 'ALL';
  renderCustomersCrm();
}

function getOrdersForCustomer(c) {
  if (!c) return [];
  const phoneKey = normalizeCustomerPhoneKey(c.phone);
  const nameKey = String(c.name || '').trim().toLowerCase();
  return (Array.isArray(state.orders) ? state.orders : []).filter((o) => {
    const oPhone = normalizeCustomerPhoneKey(o.whatsapp);
    if (phoneKey && oPhone && oPhone === phoneKey) return true;
    const oName = String(o.client || '').trim().toLowerCase();
    return Boolean(nameKey && oName && oName === nameKey);
  });
}

function openCustomerHistoryModal(custId) {
  const c = (state.customers || []).find((x) => x.id === custId);
  if (!c) return;
  const orders = getOrdersForCustomer(c);
  const totalSpent = orders.reduce((sum, o) => sum + ((Number(o.unitPrice) || 0) * (Number(o.qty) || 1)), 0);

  const titleEl = document.getElementById('custHistTitle');
  const sumEl = document.getElementById('custHistSummary');
  const listEl = document.getElementById('custHistList');
  if (titleEl) titleEl.textContent = `📋 Histórico — ${c.name}`;
  if (sumEl) {
    sumEl.innerHTML = `${c.phone ? `💬 ${escapeHtml(c.phone)}` : 'Sem WhatsApp'}${c.email ? ` • 📧 ${escapeHtml(c.email)}` : ''}<br><strong>${orders.length}</strong> pedido(s) registrado(s) • Total gasto: <strong class="text-[var(--success)]">${brl(totalSpent)}</strong>${c.notes ? `<div class="mt-1 italic">Obs.: ${escapeHtml(c.notes)}</div>` : ''}`;
  }
  if (listEl) {
    if (orders.length === 0) {
      listEl.innerHTML = '<div class="py-5 text-center text-[var(--muted-foreground)]">Nenhum pedido vinculado ainda a este cliente.</div>';
    } else {
      listEl.innerHTML = orders.map((o) => {
        const dt = formatBrasiliaDateTime(o.createdAt || o.stageEnteredAt) || '';
        const tot = (Number(o.unitPrice) || 0) * (Number(o.qty) || 1);
        return `
          <div class="p-3 rounded-xl bg-[var(--background)] border border-[var(--border)] flex items-center justify-between gap-2">
            <div class="min-w-0">
              <div class="font-bold truncate">${o.orderCode ? `#${escapeHtml(o.orderCode)} • ` : ''}${o.qty || 1}x ${escapeHtml(o.prodName || 'Peça')}</div>
              <div class="text-[11px] text-[var(--muted-foreground)]">${escapeHtml(o.status || '')}${dt ? ` • ${dt}` : ''}</div>
            </div>
            <div class="font-extrabold text-[var(--success)] shrink-0 tabular-nums">${brl(tot)}</div>
          </div>
        `;
      }).join('');
    }
  }
  document.getElementById('customerHistoryModal')?.classList.remove('hidden');
}

function closeCustomerHistoryModal() {
  document.getElementById('customerHistoryModal')?.classList.add('hidden');
}

function openOrderForCustomer(custId) {
  const c = (state.customers || []).find((x) => x.id === custId);
  if (!c) return;
  switchTab('producao');
  if (typeof openOrderModal === 'function') openOrderModal();
  setTimeout(() => {
    const cliEl = document.getElementById('oClient');
    const waEl = document.getElementById('oWhatsapp');
    if (cliEl) cliEl.value = c.name || '';
    if (waEl) waEl.value = c.phone || '';
  }, 40);
}

function exportCustomersCSV() {
  const list = Array.isArray(state.customers) ? state.customers : [];
  if (list.length === 0) {
    toast('Nenhum cliente para exportar.');
    return;
  }
  const header = ['Nome', 'WhatsApp', 'Email', 'Pedidos', 'Total Gasto (R$)', 'Observacoes'];
  const rows = list.map((c) => {
    const orders = getOrdersForCustomer(c);
    const totalSpent = orders.reduce((sum, o) => sum + ((Number(o.unitPrice) || 0) * (Number(o.qty) || 1)), 0);
    const count = Math.max(Number(c.ordersCount) || 0, orders.length);
    return [
      `"${String(c.name || '').replace(/"/g, '""')}"`,
      `"${String(c.phone || '').replace(/"/g, '""')}"`,
      `"${String(c.email || '').replace(/"/g, '""')}"`,
      count,
      totalSpent.toFixed(2).replace('.', ','),
      `"${String(c.notes || '').replace(/"/g, '""')}"`,
    ];
  });
  const csv = '\uFEFF' + [header.join(';'), ...rows.map((r) => r.join(';'))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `clientes-3demix-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  toast('Lista de clientes exportada em CSV!');
}

function renderCustomersCrm() {
  const grid = document.getElementById('customersGrid');
  const badge = document.getElementById('customersCountBadge');
  const navBadge = document.getElementById('navCustBadge');
  const rawList = Array.isArray(state.customers) ? state.customers : [];

  const enriched = rawList.map((c) => {
    const orders = getOrdersForCustomer(c);
    const ordersCount = Math.max(Number(c.ordersCount) || 0, orders.length);
    const totalSpent = orders.reduce((sum, o) => sum + ((Number(o.unitPrice) || 0) * (Number(o.qty) || 1)), 0);
    const hasWa = String(c.phone || '').replace(/\D/g, '').length >= 10;
    const hasEmail = String(c.email || '').includes('@');
    return { c, orders, ordersCount, totalSpent, hasWa, hasEmail };
  });

  if (badge) badge.textContent = `${rawList.length} ${rawList.length === 1 ? 'cliente' : 'clientes'}`;
  if (navBadge) {
    navBadge.textContent = rawList.length;
    navBadge.classList.toggle('hidden', rawList.length === 0);
  }
  const setKpi = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = String(val); };
  setKpi('custKpiTotal', enriched.length);
  setKpi('custKpiWhatsapp', enriched.filter((x) => x.hasWa).length);
  setKpi('custKpiEmail', enriched.filter((x) => x.hasEmail).length);
  setKpi('custKpiRepeat', enriched.filter((x) => x.ordersCount >= 2).length);

  const chipsEl = document.getElementById('custFilterChips');
  if (chipsEl) {
    const filters = [
      { id: 'ALL', label: `Todos (${enriched.length})` },
      { id: 'buyers', label: `Já compraram (${enriched.filter((x) => x.ordersCount > 0).length})` },
      { id: 'vip', label: `⭐ VIP (${enriched.filter((x) => x.ordersCount >= 2).length})` },
      { id: 'email', label: `📧 Com E-mail (${enriched.filter((x) => x.hasEmail).length})` },
      { id: 'leads', label: `Só orçamento (${enriched.filter((x) => x.ordersCount === 0).length})` },
    ];
    chipsEl.innerHTML = filters.map((f) => {
      const active = customersFilterMode === f.id;
      return `<button type="button" onclick="setCustomersFilter('${f.id}')" class="px-3 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer whitespace-nowrap ${active ? 'bg-[var(--primary)] text-[var(--primary-foreground)] border-[var(--primary)]' : 'bg-[var(--card)] text-[var(--foreground)] border-[var(--border)] hover:border-[var(--primary)]'}">${f.label}</button>`;
    }).join('');
  }

  if (!grid) return;

  const q = (document.getElementById('custSearch')?.value || '').trim().toLowerCase();
  let filtered = enriched;
  if (customersFilterMode === 'buyers') filtered = filtered.filter((x) => x.ordersCount > 0);
  else if (customersFilterMode === 'vip') filtered = filtered.filter((x) => x.ordersCount >= 2);
  else if (customersFilterMode === 'email') filtered = filtered.filter((x) => x.hasEmail);
  else if (customersFilterMode === 'leads') filtered = filtered.filter((x) => x.ordersCount === 0);

  if (q) {
    filtered = filtered.filter(({ c }) =>
      `${c.name || ''} ${c.phone || ''} ${c.email || ''} ${c.notes || ''}`.toLowerCase().includes(q)
    );
  }

  if (filtered.length === 0) {
    grid.innerHTML = `<div class="col-span-full py-8 text-center text-xs text-[var(--muted-foreground)]">${
      rawList.length === 0
        ? 'Nenhum cliente cadastrado ainda. Clique em <strong>+ Novo Cliente</strong> acima ou crie um pedido com nome e WhatsApp.'
        : 'Nenhum cliente encontrado com esse filtro.'
    }</div>`;
    return;
  }

  grid.innerHTML = filtered.map(({ c, ordersCount, totalSpent, hasWa }) => {
    const waDigits = String(c.phone || '').replace(/\D/g, '');
    const waMsg = encodeURIComponent(`Olá ${String(c.name || '').split(' ')[0]}! Tudo bem? Aqui é da 3DEMIX — temos novidades no catálogo em 3demix.com.br 🚀`);
    const waHref = hasWa ? `https://wa.me/${waDigits.startsWith('55') ? waDigits : '55' + waDigits}?text=${waMsg}` : '';
    const ordersLabel = `${ordersCount} ${ordersCount === 1 ? 'pedido' : 'pedidos'}`;
    const vipTag = ordersCount >= 2 ? `<span class="px-1.5 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-500/15 text-amber-700 dark:text-amber-300">⭐ VIP</span>` : '';
    return `
      <div class="p-3.5 rounded-xl bg-[var(--background)] border border-[var(--border)] flex flex-col justify-between gap-2.5 text-xs min-w-0">
        <div class="flex items-start justify-between gap-2 min-w-0">
          <div class="min-w-0">
            <div class="flex items-center gap-1.5 min-w-0">
              <span class="font-bold truncate">${escapeHtml(c.name)}</span>
              ${vipTag}
            </div>
            <div class="text-[11px] text-[var(--muted-foreground)] truncate mt-0.5">${c.phone ? escapeHtml(c.phone) : 'Sem WhatsApp'}${c.email ? ` • 📧 ${escapeHtml(c.email)}` : ''}</div>
            <div class="text-[11px] font-semibold mt-0.5 tabular-nums">${ordersLabel}${totalSpent > 0 ? ` • <span class="text-[var(--success)]">${brl(totalSpent)}</span>` : ''}</div>
            ${c.notes ? `<div class="text-[10px] text-[var(--muted-foreground)] truncate mt-0.5 italic">${escapeHtml(c.notes)}</div>` : ''}
          </div>
          <div class="flex items-center gap-0.5 shrink-0">
            <button onclick="openCustomerModal('${c.id}')" title="Editar cliente" class="px-1.5 py-1 text-[var(--muted-foreground)] hover:text-[var(--foreground)] cursor-pointer">✏️</button>
            <button onclick="deleteCustomer('${c.id}')" title="Remover cliente" class="px-1.5 py-1 text-[var(--error)] hover:opacity-80 cursor-pointer">✕</button>
          </div>
        </div>
        <div class="flex items-center gap-1.5 pt-1 border-t border-[var(--border)]/70">
          ${waHref ? `<a href="${waHref}" target="_blank" rel="noopener" class="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-[#25D366] text-white hover:opacity-90">💬 Zap</a>` : ''}
          <button type="button" onclick="openOrderForCustomer('${c.id}')" class="flex-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-[var(--secondary)] text-[var(--primary)] hover:opacity-90 cursor-pointer">+ Pedido</button>
          <button type="button" onclick="openCustomerHistoryModal('${c.id}')" class="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-[var(--secondary)] text-[var(--foreground)] hover:opacity-90 cursor-pointer">📋 Histórico</button>
        </div>
      </div>
    `;
  }).join('');
}

// =========================================================================
// AGENDA DE DIVULGAÇÃO (CONTATOS / LEADS SEPARADOS DE CLIENTES)
// =========================================================================
let clientesSubtab = 'clientes';
let prospectsFilterMode = 'ALL';

function switchClientesSubtab(tab) {
  clientesSubtab = tab === 'agenda' ? 'agenda' : 'clientes';
  const isClientes = clientesSubtab === 'clientes';
  document.getElementById('custSub-clientes')?.classList.toggle('hidden', !isClientes);
  document.getElementById('custSub-agenda')?.classList.toggle('hidden', isClientes);

  const btnCli = document.getElementById('custSubBtn-clientes');
  const btnAg = document.getElementById('custSubBtn-agenda');
  if (btnCli) {
    btnCli.className = `px-3.5 py-2 rounded-xl text-xs transition cursor-pointer whitespace-nowrap ${isClientes ? 'font-bold bg-[var(--primary)] text-[var(--primary-foreground)]' : 'font-semibold bg-[var(--secondary)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]'}`;
  }
  if (btnAg) {
    btnAg.className = `px-3.5 py-2 rounded-xl text-xs transition cursor-pointer whitespace-nowrap ${!isClientes ? 'font-bold bg-[var(--primary)] text-[var(--primary-foreground)]' : 'font-semibold bg-[var(--secondary)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]'}`;
  }
  renderCustomersCrm();
  renderProspectsList();
}

function pruneProspectsAgainstCustomers() {
  if (!Array.isArray(state.prospects) || state.prospects.length === 0) return 0;
  const custPhones = new Set((state.customers || []).map((c) => normalizeCustomerPhoneKey(c.phone)).filter(Boolean));
  const custEmails = new Set((state.customers || []).map((c) => String(c.email || '').trim().toLowerCase()).filter((e) => e.includes('@')));
  const before = state.prospects.length;
  state.prospects = state.prospects.filter((p) => {
    const pk = normalizeCustomerPhoneKey(p.phone);
    const em = String(p.email || '').trim().toLowerCase();
    if (pk && custPhones.has(pk)) return false;
    if (em && custEmails.has(em)) return false;
    return true;
  });
  return before - state.prospects.length;
}

function setProspectsFilter(mode) {
  prospectsFilterMode = mode || 'ALL';
  renderProspectsList();
}

function openProspectModal() {
  const n = document.getElementById('prosName');
  const p = document.getElementById('prosPhone');
  const e = document.getElementById('prosEmail');
  if (n) n.value = '';
  if (p) p.value = '';
  if (e) e.value = '';
  document.getElementById('prospectModal')?.classList.remove('hidden');
  if (n) setTimeout(() => n.focus(), 50);
}

function closeProspectModal() {
  document.getElementById('prospectModal')?.classList.add('hidden');
}

function confirmSaveProspect() {
  const name = (document.getElementById('prosName')?.value || '').trim();
  const phone = (document.getElementById('prosPhone')?.value || '').trim();
  const email = (document.getElementById('prosEmail')?.value || '').trim().toLowerCase();
  if (!name) {
    toast('Informe o nome do contato.');
    return;
  }
  const pk = normalizeCustomerPhoneKey(phone);
  if (!pk && !email.includes('@')) {
    toast('Informe pelo menos o WhatsApp (com DDD) ou E-mail.');
    return;
  }
  if (!Array.isArray(state.prospects)) state.prospects = [];

  const custMatch = (state.customers || []).some((c) =>
    (pk && normalizeCustomerPhoneKey(c.phone) === pk) ||
    (email.includes('@') && String(c.email || '').trim().toLowerCase() === email)
  );
  if (custMatch) {
    toast(`"${name}" já está em Meus Clientes! Não precisa adicionar na Agenda.`);
    closeProspectModal();
    return;
  }

  const dup = state.prospects.some((x) =>
    (pk && normalizeCustomerPhoneKey(x.phone) === pk) ||
    (email.includes('@') && String(x.email || '').trim().toLowerCase() === email)
  );
  if (dup) {
    toast(`"${name}" já está na Agenda de Divulgação.`);
    closeProspectModal();
    return;
  }

  state.prospects.unshift({
    id: 'pros_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
    name,
    phone,
    email,
    status: 'novo',
    lastContactAt: 0,
    createdAt: Date.now(),
  });
  persist();
  renderProspectsList();
  closeProspectModal();
  toast(`Contato "${name}" adicionado à Agenda de Divulgação!`);
}

function toggleProspectBlocked(prosId) {
  const p = (state.prospects || []).find((x) => x.id === prosId);
  if (!p) return;
  p.status = p.status === 'bloqueado' ? (p.lastContactAt ? 'divulgado' : 'novo') : 'bloqueado';
  persist();
  renderProspectsList();
}

function deleteProspect(prosId) {
  state.prospects = (state.prospects || []).filter((x) => x.id !== prosId);
  persist();
  renderProspectsList();
}

function convertProspectToCustomer(prosId) {
  const p = (state.prospects || []).find((x) => x.id === prosId);
  if (!p) return;
  if (!Array.isArray(state.customers)) state.customers = [];
  state.customers.unshift({
    id: 'cust_' + Date.now(),
    name: p.name,
    phone: p.phone || '',
    email: p.email || '',
    notes: 'Convertido da Agenda de Divulgação',
    ordersCount: 0,
    lastOrderAt: Date.now(),
  });
  pruneProspectsAgainstCustomers();
  if (window.logAudit) window.logAudit('create', 'Clientes', `Converteu contato "${p.name}" da Agenda para Meus Clientes`);
  persist();
  renderCustomersCrm();
  renderProspectsList();
  toast(`"${p.name}" movido para Meus Clientes e removido da Agenda!`);
}

function decodeQuotedPrintableUtf8(str) {
  try {
    const cleaned = String(str || '').replace(/=\r?\n/g, '');
    const bytes = [];
    for (let i = 0; i < cleaned.length; i += 1) {
      if (cleaned[i] === '=' && /^[0-9A-Fa-f]{2}$/.test(cleaned.slice(i + 1, i + 3))) {
        bytes.push(parseInt(cleaned.slice(i + 1, i + 3), 16));
        i += 2;
      } else {
        bytes.push(cleaned.charCodeAt(i));
      }
    }
    return new TextDecoder('utf-8').decode(new Uint8Array(bytes));
  } catch {
    return str;
  }
}

function parseVcfContacts(text) {
  const unfolded = String(text || '').replace(/\r\n[ \t]/g, '').replace(/\n[ \t]/g, '');
  const blocks = unfolded.split(/BEGIN:VCARD/i).slice(1);
  const out = [];
  for (const blk of blocks) {
    let name = '';
    const phones = [];
    let email = '';
    for (const rawLine of blk.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || /^END:VCARD/i.test(line)) continue;
      const colonIdx = line.indexOf(':');
      if (colonIdx === -1) continue;
      const meta = line.slice(0, colonIdx).toUpperCase();
      let val = line.slice(colonIdx + 1).trim();
      if (meta.includes('ENCODING=QUOTED-PRINTABLE')) val = decodeQuotedPrintableUtf8(val);

      if (/^FN\b/.test(meta) && val) {
        name = val;
      } else if (/^N\b/.test(meta) && !name && val) {
        const parts = val.split(';').map((s) => s.trim()).filter(Boolean);
        if (parts.length > 0) name = parts.reverse().join(' ');
      } else if (/^TEL\b/.test(meta) && val) {
        phones.push({ isCell: /CELL|MOBILE|WA|WHATS/i.test(meta), val });
      } else if (/^EMAIL\b/.test(meta) && !email && val.includes('@')) {
        email = val.toLowerCase();
      }
    }
    const bestPhone = (phones.find((p) => p.isCell) || phones[0] || {}).val || '';
    if (name && (normalizeCustomerPhoneKey(bestPhone) || email)) {
      out.push({ name, phone: bestPhone, email });
    }
  }
  return out;
}

function parseCsvRowsSmart(text, sep) {
  const rows = [];
  let row = [];
  let cur = '';
  let inQ = false;
  const src = String(text || '').replace(/^\uFEFF/, '');
  for (let i = 0; i < src.length; i += 1) {
    const ch = src[i];
    if (ch === '"') {
      if (inQ && src[i + 1] === '"') { cur += '"'; i += 1; }
      else inQ = !inQ;
    } else if (ch === sep && !inQ) {
      row.push(cur.trim());
      cur = '';
    } else if ((ch === '\n' || ch === '\r') && !inQ) {
      if (ch === '\r' && src[i + 1] === '\n') i += 1;
      row.push(cur.trim());
      if (row.some((cell) => cell !== '')) rows.push(row);
      row = [];
      cur = '';
    } else {
      cur += ch;
    }
  }
  row.push(cur.trim());
  if (row.some((cell) => cell !== '')) rows.push(row);
  return rows;
}

function cleanImportedPhone(raw) {
  let d = String(raw || '').replace(/\D/g, '');
  // Remove código de operadora (ex: 041(41)98617-0092 ou 03131999999999 -> DDD+número)
  if ((d.length === 13 || d.length === 14) && d.startsWith('0')) {
    d = d.slice(3);
  } else if (d.length === 12 && d.startsWith('0')) {
    d = d.slice(1);
  }
  return d;
}

function pickBestPhoneCandidate(candidates) {
  const expanded = [];
  for (const raw of candidates) {
    String(raw || '').split(':::').forEach((part) => {
      const clean = part.trim();
      if (clean) expanded.push(clean);
    });
  }
  let fallback = '';
  for (const cand of expanded) {
    const cleaned = cleanImportedPhone(cand);
    const key = normalizeCustomerPhoneKey(cleaned);
    if (!key) continue;
    // Prefere celular (11 dígitos com 9 no início do número)
    if (key.length === 11 && key[2] === '9') return key;
    if (!fallback) fallback = key;
  }
  return fallback;
}

function pickBestEmailCandidate(candidates) {
  for (const raw of candidates) {
    for (const part of String(raw || '').split(':::')) {
      const clean = part.trim().toLowerCase();
      if (clean.includes('@') && clean.includes('.')) return clean;
    }
  }
  return '';
}

function parseCsvContacts(text) {
  const firstLine = String(text || '').replace(/^\uFEFF/, '').split(/\r?\n/)[0] || '';
  const sep = (firstLine.split(';').length > firstLine.split(',').length) ? ';' : ',';
  const rows = parseCsvRowsSmart(text, sep);
  if (rows.length < 2) return [];

  const headers = rows[0].map((h) => h.toLowerCase());
  const findIdx = (re) => headers.findIndex((h) => re.test(h));
  const findAllIdx = (re) => headers.map((h, i) => (re.test(h) ? i : -1)).filter((i) => i !== -1);

  const firstIdx = findIdx(/^(nome|name|first name|given name)$/);
  const midIdx = findIdx(/^(middle name|nome do meio)$/);
  const lastIdx = findIdx(/^(sobrenome|last name|family name)$/);
  const nickIdx = findIdx(/^(nickname|apelido|file as|organization name|empresa)$/);

  // Prefere colunas "... - Value" (Google Contatos), senão qualquer coluna de telefone/email que não seja Label/Type
  let phoneCols = findAllIdx(/(?:phone|tel|whats|cel|mobile|fone).*value/);
  if (phoneCols.length === 0) phoneCols = findAllIdx(/^(?!.*(?:label|type|tipo)).*(?:whats|cel|mobile|tel|phone|fone)/);
  let emailCols = findAllIdx(/e-?mail.*value/);
  if (emailCols.length === 0) emailCols = findAllIdx(/^(?!.*(?:label|type|tipo)).*e-?mail/);

  const out = [];
  for (let i = 1; i < rows.length; i += 1) {
    const cols = rows[i];
    const nameParts = [
      firstIdx >= 0 ? cols[firstIdx] : (cols[0] || ''),
      midIdx >= 0 ? cols[midIdx] : '',
      lastIdx >= 0 ? cols[lastIdx] : '',
    ].map((s) => String(s || '').trim()).filter(Boolean);
    const name = nameParts.join(' ') || (nickIdx >= 0 ? String(cols[nickIdx] || '').trim() : '');
    const phone = pickBestPhoneCandidate(phoneCols.map((idx) => cols[idx]));
    const email = pickBestEmailCandidate(emailCols.map((idx) => cols[idx]));
    if (name && (normalizeCustomerPhoneKey(phone) || email)) {
      out.push({ name, phone, email });
    }
  }
  return out;
}

async function importProspectsFile(event) {
  const file = event?.target?.files?.[0];
  if (!file) return;
  try {
    const text = await file.text();
    const isVcf = /\.vcf$/i.test(file.name) || /BEGIN:VCARD/i.test(text);
    const parsed = isVcf ? parseVcfContacts(text) : parseCsvContacts(text);
    if (parsed.length === 0) {
      toast('Nenhum contato com WhatsApp ou E-mail encontrado no arquivo.');
      return;
    }

    if (!Array.isArray(state.prospects)) state.prospects = [];
    const custPhones = new Set((state.customers || []).map((c) => normalizeCustomerPhoneKey(c.phone)).filter(Boolean));
    const custEmails = new Set((state.customers || []).map((c) => String(c.email || '').trim().toLowerCase()).filter(Boolean));
    const prosPhones = new Set(state.prospects.map((p) => normalizeCustomerPhoneKey(p.phone)).filter(Boolean));
    const prosEmails = new Set(state.prospects.map((p) => String(p.email || '').trim().toLowerCase()).filter(Boolean));

    let added = 0;
    let skippedCustomers = 0;
    let skippedDup = 0;

    parsed.forEach((item, idx) => {
      const pk = normalizeCustomerPhoneKey(item.phone);
      const em = String(item.email || '').trim().toLowerCase();
      if ((pk && custPhones.has(pk)) || (em && custEmails.has(em))) {
        skippedCustomers += 1;
        return;
      }
      if ((pk && prosPhones.has(pk)) || (em && prosEmails.has(em))) {
        skippedDup += 1;
        return;
      }
      if (pk) prosPhones.add(pk);
      if (em) prosEmails.add(em);
      state.prospects.unshift({
        id: `pros_${Date.now()}_${idx}`,
        name: item.name,
        phone: item.phone || '',
        email: em,
        status: 'novo',
        lastContactAt: 0,
        createdAt: Date.now(),
      });
      added += 1;
    });

    persist();
    renderProspectsList();
    if (window.logAudit) window.logAudit('create', 'Clientes', `Importou ${added} contatos para a Agenda de Divulgação`);
    toast(`✅ ${added} contato(s) importado(s)!${skippedCustomers ? ` (${skippedCustomers} já eram clientes)` : ''}${skippedDup ? ` (${skippedDup} repetidos)` : ''}`);
  } catch (err) {
    console.error('Erro ao importar agenda:', err);
    toast('Não foi possível ler o arquivo da agenda.');
  } finally {
    if (event?.target) event.target.value = '';
  }
}

function renderProspectsList() {
  if (!Array.isArray(state.prospects)) state.prospects = [];
  pruneProspectsAgainstCustomers();

  const badge = document.getElementById('prospectsCountBadge');
  if (badge) badge.textContent = String(state.prospects.length);

  const list = state.prospects;
  const setKpi = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = String(val); };
  setKpi('prosKpiTotal', list.length);
  setKpi('prosKpiPending', list.filter((p) => p.status !== 'divulgado' && p.status !== 'bloqueado').length);
  setKpi('prosKpiSent', list.filter((p) => p.status === 'divulgado').length);
  setKpi('prosKpiBlocked', list.filter((p) => p.status === 'bloqueado').length);

  const chipsEl = document.getElementById('prosFilterChips');
  if (chipsEl) {
    const filters = [
      { id: 'ALL', label: `Todos (${list.length})` },
      { id: 'novo', label: `🆕 Não divulgados (${list.filter((p) => p.status !== 'divulgado' && p.status !== 'bloqueado').length})` },
      { id: 'divulgado', label: `✅ Já divulgados (${list.filter((p) => p.status === 'divulgado').length})` },
      { id: 'email', label: `📧 Com E-mail (${list.filter((p) => String(p.email || '').includes('@')).length})` },
      { id: 'bloqueado', label: `🚫 Não enviar (${list.filter((p) => p.status === 'bloqueado').length})` },
    ];
    chipsEl.innerHTML = filters.map((f) => {
      const active = prospectsFilterMode === f.id;
      return `<button type="button" onclick="setProspectsFilter('${f.id}')" class="px-3 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer whitespace-nowrap ${active ? 'bg-[var(--primary)] text-[var(--primary-foreground)] border-[var(--primary)]' : 'bg-[var(--card)] text-[var(--foreground)] border-[var(--border)] hover:border-[var(--primary)]'}">${f.label}</button>`;
    }).join('');
  }

  const grid = document.getElementById('prospectsGrid');
  if (!grid) return;

  const q = (document.getElementById('prosSearch')?.value || '').trim().toLowerCase();
  let filtered = list;
  if (prospectsFilterMode === 'novo') filtered = filtered.filter((p) => p.status !== 'divulgado' && p.status !== 'bloqueado');
  else if (prospectsFilterMode === 'divulgado') filtered = filtered.filter((p) => p.status === 'divulgado');
  else if (prospectsFilterMode === 'email') filtered = filtered.filter((p) => String(p.email || '').includes('@'));
  else if (prospectsFilterMode === 'bloqueado') filtered = filtered.filter((p) => p.status === 'bloqueado');

  if (q) {
    filtered = filtered.filter((p) => `${p.name || ''} ${p.phone || ''} ${p.email || ''}`.toLowerCase().includes(q));
  }

  if (filtered.length === 0) {
    grid.innerHTML = `<div class="col-span-full py-8 text-center text-xs text-[var(--muted-foreground)]">${
      list.length === 0
        ? 'Sua Agenda de Divulgação está vazia. Clique em <strong>📥 Importar Agenda (.vcf / .csv)</strong> para subir os contatos do seu celular!'
        : 'Nenhum contato encontrado com esse filtro.'
    }</div>`;
    return;
  }

  grid.innerHTML = filtered.slice(0, 120).map((p) => {
    const isBlocked = p.status === 'bloqueado';
    const isSent = p.status === 'divulgado';
    const sentDate = p.lastContactAt ? new Date(p.lastContactAt).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) : '';
    const statusBadge = isBlocked
      ? '<span class="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-red-500/15 text-red-700 dark:text-red-300">🚫 Não enviar</span>'
      : (isSent
        ? `<span class="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">✅ Divulgado ${sentDate}</span>`
        : '<span class="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-sky-500/15 text-sky-700 dark:text-sky-300">🆕 Novo</span>');

    return `
      <div class="p-3.5 rounded-xl bg-[var(--background)] border border-[var(--border)] flex flex-col justify-between gap-2 text-xs min-w-0 ${isBlocked ? 'opacity-65' : ''}">
        <div class="flex items-start justify-between gap-2 min-w-0">
          <div class="min-w-0">
            <div class="flex items-center gap-1.5 flex-wrap">
              <span class="font-bold truncate">${escapeHtml(p.name)}</span>
              ${statusBadge}
            </div>
            <div class="text-[11px] text-[var(--muted-foreground)] truncate mt-0.5">${p.phone ? escapeHtml(p.phone) : 'Sem WhatsApp'}${p.email ? ` • 📧 ${escapeHtml(p.email)}` : ''}</div>
          </div>
          <div class="flex items-center gap-0.5 shrink-0">
            <button type="button" onclick="toggleProspectBlocked('${p.id}')" title="${isBlocked ? 'Liberar para divulgação' : 'Marcar para não enviar'}" class="px-1.5 py-1 text-[var(--muted-foreground)] hover:text-[var(--foreground)] cursor-pointer">${isBlocked ? '🔓' : '🚫'}</button>
            <button type="button" onclick="deleteProspect('${p.id}')" title="Remover da Agenda" class="px-1.5 py-1 text-[var(--error)] hover:opacity-80 cursor-pointer">✕</button>
          </div>
        </div>
        <div class="flex items-center gap-1.5 pt-1 border-t border-[var(--border)]/70">
          <button type="button" onclick="convertProspectToCustomer('${p.id}')" class="flex-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-[var(--secondary)] text-[var(--primary)] hover:opacity-90 cursor-pointer">✅ Virou Cliente</button>
        </div>
      </div>
    `;
  }).join('') + (filtered.length > 120 ? `<div class="col-span-full text-center text-[11px] text-[var(--muted-foreground)] py-2">Mostrando os 120 primeiros de ${filtered.length} contatos (use a busca para filtrar).</div>` : '');
}

let draggedOrderId = null;
let prodMonitorClockTimer = null;
let prodMonitorRefreshTimer = null;
let isProdFallbackFullscreen = false;

function formatHoursShort(hours) {
  const totalMin = Math.max(0, Math.round((Number(hours) || 0) * 60));
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  if (h === 0 && m === 0) return '0min';
  if (h === 0) return `${m}min`;
  return m > 0 ? `${h}h${String(m).padStart(2, '0')}` : `${h}h`;
}

function getOrderEstimatedHours(order) {
  const p = state.catalog.find((x) => x.id === order.prodId);
  if (!p) return 0;
  return computeCosts(p).totalHours * (Number(order.qty) || 1);
}

function getOrderDeadlineMeta(order) {
  const estHours = getOrderEstimatedHours(order);
  if (order.status === 'enviado') {
    return { level: 'done', daysLeft: null, label: 'Concluído', badgeClass: 'bg-[var(--success)]/15 text-[var(--success)]', borderClass: 'border-[var(--border)]', estHours };
  }
  if (!order.deadline) {
    return { level: 'none', daysLeft: null, label: 'Sem prazo', badgeClass: 'bg-[var(--secondary)] text-[var(--muted-foreground)]', borderClass: 'border-[var(--border)]', estHours };
  }

  const parts = String(order.deadline).split('-').map((n) => parseInt(n, 10));
  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    return { level: 'none', daysLeft: null, label: 'Sem prazo', badgeClass: 'bg-[var(--secondary)] text-[var(--muted-foreground)]', borderClass: 'border-[var(--border)]', estHours };
  }

  const now = new Date();
  const todayMid = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const dueMid = new Date(parts[0], parts[1] - 1, parts[2]).getTime();
  const daysLeft = Math.round((dueMid - todayMid) / 86400000);

  if (daysLeft < 0) {
    const dLate = Math.abs(daysLeft);
    return {
      level: 'late',
      daysLeft,
      label: `🔴 Atrasado há ${dLate} ${dLate === 1 ? 'dia' : 'dias'}`,
      badgeClass: 'bg-red-500/15 text-red-600 dark:text-red-400',
      borderClass: 'border-red-500/60',
      estHours
    };
  }
  if (daysLeft === 0) {
    return {
      level: 'soon',
      daysLeft: 0,
      label: '🟡 Vence HOJE',
      badgeClass: 'bg-amber-500/20 text-amber-700 dark:text-amber-300',
      borderClass: 'border-amber-500/60',
      estHours
    };
  }
  if (daysLeft === 1) {
    return {
      level: 'soon',
      daysLeft: 1,
      label: '🟡 Vence amanhã',
      badgeClass: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
      borderClass: 'border-amber-400/50',
      estHours
    };
  }
  return {
    level: 'ok',
    daysLeft,
    label: `🟢 No prazo (${daysLeft}d)`,
    badgeClass: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
    borderClass: 'border-[var(--border)]',
    estHours
  };
}

function renderProductionThermometer() {
  const box = document.getElementById('productionThermometerBox');
  if (!box) return;

  const activeOrders = state.orders.filter((o) => o.status !== 'enviado');
  const enriched = activeOrders.map((o) => ({ o, meta: getOrderDeadlineMeta(o) }));
  const lateList = enriched.filter((x) => x.meta.level === 'late').sort((a, b) => a.meta.daysLeft - b.meta.daysLeft);
  const soonList = enriched.filter((x) => x.meta.level === 'soon').sort((a, b) => a.meta.daysLeft - b.meta.daysLeft);
  const okList = enriched.filter((x) => x.meta.level === 'ok');

  const printQueueOrders = enriched.filter((x) => x.o.status === 'afazer' || x.o.status === 'imprimindo');
  const pendingPrintHours = printQueueOrders.reduce((sum, x) => sum + x.meta.estHours, 0);

  // Calcula temperatura (0 = 100% em dia/verde, 50 = atenção/amarelo, 100 = crítico/vermelho)
  let tempPct = 12;
  let statusTitle = '🟢 Produção em Dia';
  let statusColor = 'text-[var(--success)]';
  let barGradient = 'from-emerald-500 to-emerald-400';

  if (lateList.length > 0) {
    tempPct = Math.min(100, 72 + lateList.length * 10);
    statusTitle = `🔴 Alerta de Atraso (${lateList.length} ${lateList.length === 1 ? 'pedido' : 'pedidos'})`;
    statusColor = 'text-[var(--error)]';
    barGradient = 'from-emerald-500 via-amber-400 to-red-500';
  } else if (soonList.length > 0 || pendingPrintHours > 16) {
    tempPct = Math.min(68, 42 + soonList.length * 8);
    statusTitle = '🟡 Atenção aos Prazos';
    statusColor = 'text-amber-600 dark:text-amber-400';
    barGradient = 'from-emerald-500 to-amber-400';
  }

  // Cruzamento inteligente com estoque de filamento para pedidos que ainda vão imprimir
  const neededByFil = {};
  for (const { o } of printQueueOrders) {
    const p = state.catalog.find((x) => x.id === o.prodId);
    if (!p) continue;
    for (const fItem of getProductFilaments(p)) {
      neededByFil[fItem.filId] = (neededByFil[fItem.filId] || 0) + (Number(fItem.weight) || 0) * (Number(o.qty) || 1);
    }
  }
  const filamentShortages = [];
  for (const [filId, gramsNeeded] of Object.entries(neededByFil)) {
    const fil = state.filaments.find((f) => f.id === filId);
    if (fil && fil.leftGrams < gramsNeeded) {
      filamentShortages.push(`${fil.name}: precisa de ${Math.round(gramsNeeded)}g (tem ${Math.round(fil.leftGrams)}g)`);
    }
  }

  // Monta Plano de Ação ("O que fazer para ficar em dia")
  const actions = [];
  if (activeOrders.length === 0) {
    actions.push('✅ Fila livre! Nenhum pedido pendente no momento — ótimo momento para produzir estoque de peças mais vendidas ou divulgar a vitrine 3demix.com.br.');
  } else {
    if (lateList.length > 0) {
      const top = lateList[0];
      actions.push(`🚨 Prioridade máxima: coloque "${top.o.prodName}" (${top.o.client}, ${top.meta.label.replace('🔴 ', '')}) na frente da fila${top.meta.estHours > 0 ? ` (~${formatHoursShort(top.meta.estHours)} de impressão)` : ''} e avise o cliente pelo WhatsApp.`);
    }
    const soonNotStarted = soonList.filter((x) => x.o.status === 'afazer');
    if (soonNotStarted.length > 0) {
      const firstSoon = soonNotStarted[0];
      actions.push(`⚡ Inicie hoje na Bambu A1: "${firstSoon.o.prodName}" (${firstSoon.o.client} — ${firstSoon.meta.label.replace('🟡 ', '')}) ainda está em "A Fazer".`);
    }
    const packagingSoon = [...lateList, ...soonList].filter((x) => x.o.status === 'embalando');
    if (packagingSoon.length > 0) {
      actions.push(`📦 Despache rápido: ${packagingSoon.length} ${packagingSoon.length === 1 ? 'pedido já está' : 'pedidos já estão'} em "Embalando" com prazo curto — finalize e envie para tirar do vermelho.`);
    }
    if (pendingPrintHours > 12) {
      const daysAt12h = (pendingPrintHours / 12).toFixed(1).replace('.', ',');
      actions.push(`⏱️ Carga na A1: há ${formatHoursShort(pendingPrintHours)} de impressão na fila (~${daysAt12h} dias a 12h/dia). Agrupe peças da mesma cor na mesma mesa (batch) ou programe impressão noturna para ganhar tempo.`);
    }
    if (filamentShortages.length > 0) {
      actions.push(`🧵 Atenção ao estoque: falta filamento para completar a fila — ${filamentShortages.join('; ')}.`);
    }
    if (actions.length === 0) {
      actions.push(`✅ Tudo sob controle! Sua fila tem ${formatHoursShort(pendingPrintHours)} de impressão pendentes e todos os pedidos estão dentro do prazo.`);
    }
  }

  box.innerHTML = `
    <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
      <div class="space-y-1">
        <div class="flex flex-wrap items-center gap-2">
          <span class="text-sm font-extrabold">🌡️ Termômetro da Produção</span>
          <span class="text-xs font-extrabold ${statusColor}">${statusTitle}</span>
        </div>
        <p class="text-[11px] text-[var(--muted-foreground)]">Acompanhamento automático de prazos, carga horária da Bambu Lab A1 e estoque de filamento</p>
      </div>
      <div class="flex flex-wrap items-center gap-2 text-xs tabular-nums">
        <span class="px-2.5 py-1 rounded-xl font-bold bg-red-500/10 text-red-600 dark:text-red-400">🔴 ${lateList.length} ${lateList.length === 1 ? 'atrasado' : 'atrasados'}</span>
        <span class="px-2.5 py-1 rounded-xl font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300">🟡 ${soonList.length} hoje/amanhã</span>
        <span class="px-2.5 py-1 rounded-xl font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">🟢 ${okList.length} no prazo</span>
        <span class="px-2.5 py-1 rounded-xl font-bold bg-[var(--secondary)] text-[var(--primary)]">⏱️ Fila A1: ${formatHoursShort(pendingPrintHours)}</span>
      </div>
    </div>

    <!-- Barra Termômetro -->
    <div class="space-y-1">
      <div class="w-full h-3 rounded-full bg-[var(--secondary)] overflow-hidden p-0.5">
        <div class="h-full rounded-full bg-gradient-to-r ${barGradient} transition-all duration-500" style="width:${tempPct}%"></div>
      </div>
      <div class="flex justify-between text-[10px] font-semibold text-[var(--muted-foreground)]">
        <span>🟢 Em dia</span>
        <span>🟡 Atenção</span>
        <span>🔴 Atrasado</span>
      </div>
    </div>

    <!-- Plano de Ação -->
    <div class="p-3 rounded-xl bg-[var(--background)] border border-[var(--border)] space-y-1.5">
      <div class="text-xs font-extrabold text-[var(--foreground)]">💡 O que fazer para ficar em dia:</div>
      <ul class="space-y-1 text-xs text-[var(--muted-foreground)]">
        ${actions.map((a) => `<li class="leading-relaxed">${escapeHtml(a)}</li>`).join('')}
      </ul>
    </div>
  `;
}

function moveOrderToStage(orderId, targetStageId) {
  const order = state.orders.find((o) => o.id === orderId);
  if (!order) return;
  const targetStage = ORDER_STAGES.find((s) => s.id === targetStageId);
  if (!targetStage || order.status === targetStageId) return;

  const prevStatus = order.status;
  const prevStage = ORDER_STAGES.find((s) => s.id === prevStatus);
  const nowIso = new Date().toISOString();
  const op = window.getActiveOperator ? window.getActiveOperator() : null;
  order.status = targetStageId;
  order.stageEnteredAt = nowIso;
  if (!Array.isArray(order.stageHistory)) order.stageHistory = [];
  order.stageHistory.push({ stage: targetStageId, at: nowIso, by: op ? op.name : 'Equipe' });
  if (targetStageId === 'enviado' && !order.completedAt) {
    order.completedAt = Date.now();
  }

  // Sincroniza tarefa vinculada (se existir) ao concluir ou iniciar produção
  if (order.linkedTaskId && window.moveTaskToStage) {
    if (targetStageId === 'imprimindo') window.moveTaskToStage(order.linkedTaskId, 'doing');
    else if (targetStageId === 'embalando') window.moveTaskToStage(order.linkedTaskId, 'review');
    else if (targetStageId === 'enviado') {
      window.moveTaskToStage(order.linkedTaskId, 'done', {
        autoFromOrder: true,
        completionSummary: `Pedido ${order.orderCode ? `#${order.orderCode} ` : ''}concluído e marcado como Enviado na aba Produção.`,
      });
    }
  }

  if (window.logAudit) {
    window.logAudit('move', 'Produção', `Moveu pedido de ${order.client} (${order.qty}x ${order.prodName}): ${prevStage ? prevStage.label : prevStatus} → ${targetStage.label}`);
  }

  if (order.isInternalUse && order.internalUseId && Array.isArray(state.internalUses)) {
    const linkedUse = state.internalUses.find((u) => u.id === order.internalUseId);
    if (linkedUse) {
      if (targetStageId === 'enviado') {
        linkedUse.completed = true;
        linkedUse.completedAt = Date.now();
      } else if (prevStatus === 'enviado') {
        linkedUse.completed = false;
      }
    }
  }

  if (targetStageId === 'enviado' && order.isInternalUse) {
    toast(`✓ ${order.client || 'Uso interno'} concluído! Custo operacional (Luz+A1) contabilizado no Fluxo de Caixa.`);
  } else if (targetStageId === 'enviado' && !order.saleRecorded) {
    const p = state.catalog.find((x) => x.id === order.prodId);
    const ch = state.config.channels.find((c) => c.id === order.channelId) || state.config.channels[0];
    if (p && ch) {
      order.saleId = recordSaleFromProduct(p, ch, order.qty, order.unitPrice, order.filaments);
      order.saleRecorded = true;
      toast('Pedido concluído! Venda lançada e estoque atualizado.');
    } else {
      toast(`Pedido movido para "${targetStage.label}".`);
    }
  } else if (prevStatus === 'enviado' && order.saleRecorded && !order.isInternalUse) {
    toast(`Pedido voltou para "${targetStage.label}" (a venda já registrada não será duplicada).`);
  } else {
    toast(`Pedido movido para "${targetStage.label}".`);
  }

  if (window._onKanbanOrderMoved) {
    window._onKanbanOrderMoved(order, targetStageId, prevStatus);
  }

  if (window.pushSystemNotification) {
    const codeLabel = order.orderCode ? `#${order.orderCode}` : order.client;
    const teamList = Array.isArray(state.team) ? state.team : [];
    const waTargets = [];
    const mentionMap = [];
    const clientDigits = String(order.whatsapp || '').replace(/\D/g, '');
    const stageMsgText = `🖨️ *Produção 3DEMIX — Pedido ${codeLabel}*\n\nCliente: *${order.client}* (${order.qty}x ${order.prodName})\nEtapa: *${prevStage ? prevStage.label : prevStatus} → ${targetStage.label}*${order.assigneeName ? `\n👤 Responsável: ${order.assigneeName}` : '\n👤 Sem responsável'}\n✍️ Por: ${op ? op.name : 'Produção'}`;
    if (order.assigneeId) {
      const assigneeMember = teamList.find((m) => m.id === order.assigneeId && m.active !== false && m.whatsapp);
      if (assigneeMember) {
        const d = String(assigneeMember.whatsapp).replace(/\D/g, '');
        if (d.length >= 10) {
          mentionMap.push({ name: assigneeMember.name || order.assigneeName || '', phone: assigneeMember.whatsapp });
        }
        if (d.length >= 10 && (!clientDigits || d.slice(-11) !== clientDigits.slice(-11))) {
          waTargets.push({
            name: assigneeMember.name || 'Equipe 3DEMIX',
            phone: assigneeMember.whatsapp,
            message: stageMsgText,
          });
        }
      }
    }

    window.pushSystemNotification({
      eventKey: `order_move_${order.id}_${targetStageId}_${order.stageHistory.length}`,
      severity: 'info',
      category: 'producao',
      title: `Pedido ${codeLabel} → ${targetStage.label}`,
      body: `${order.client} (${order.qty}x ${order.prodName})${order.assigneeName ? ` • Resp.: ${order.assigneeName}` : ''}`,
      targetAudience: order.assigneeId ? `member:${order.assigneeId}` : 'all',
      entityType: 'order',
      entityId: order.id,
      origin: op ? op.name : 'Produção',
      whatsappGroupMessage: stageMsgText,
      whatsappGroupMentions: mentionMap,
      whatsappTargets: waTargets,
    });
  }

  persist();
  renderAll();
  if (window.renderManagerDashboard) window.renderManagerDashboard();
}

function _parseOrderTimestampMs(val) {
  if (!val) return 0;
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'object' && typeof val.toMillis === 'function') return val.toMillis();
  if (typeof val === 'object' && typeof val.seconds === 'number') return val.seconds * 1000;
  const parsed = Date.parse(String(val));
  return Number.isFinite(parsed) ? parsed : 0;
}

function formatBrasiliaDateTime(ts) {
  const ms = _parseOrderTimestampMs(ts);
  if (!ms) return '';
  try {
    const parts = new Intl.DateTimeFormat('pt-BR', {
      timeZone: 'America/Sao_Paulo',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(new Date(ms));
    const get = (t) => (parts.find((p) => p.type === t) || {}).value || '00';
    return `${get('day')}/${get('month')}/${get('year')} ${get('hour')}:${get('minute')}`;
  } catch {
    return new Date(ms).toLocaleString('pt-BR');
  }
}

window.confirmOrderPixPayment = function (orderId) {
  const order = state.orders.find((o) => o.id === orderId);
  if (!order) return;
  if (order.paymentStatus === 'pago') {
    toast('O pagamento PIX deste pedido já foi confirmado.');
    return;
  }
  const codeLabel = order.orderCode ? `#${order.orderCode}` : order.client;
  if (!confirm(`Confirmar que o comprovante PIX do pedido ${codeLabel} (${brl((order.unitPrice || 0) * (order.qty || 1))}) foi recebido e conferido?`)) {
    return;
  }
  const op = window.getActiveOperator ? window.getActiveOperator() : null;
  const confirmedBy = op ? op.name : 'Equipe 3DEMIX';
  order.paymentStatus = 'pago';
  order.paidAt = new Date().toISOString();
  order.paidConfirmedBy = confirmedBy;

  if (window._onOrderPaymentConfirmed) {
    window._onOrderPaymentConfirmed(order, confirmedBy);
  }

  if (window.pushSystemNotification) {
    const msgGrupo = `✅ *PIX Confirmado — 3DEMIX*\nPedido: *${codeLabel}* (${order.client})\nValor: *${brl((order.unitPrice || 0) * (order.qty || 1))}*\n🚀 Liberado para produção!\n✍️ Conferido por: ${confirmedBy}`;
    const teamList = Array.isArray(state.team) ? state.team : [];
    const assigneeMember = order.assigneeId ? teamList.find((m) => m.id === order.assigneeId && m.active !== false && m.whatsapp) : null;
    const waTargets = assigneeMember ? [{ name: assigneeMember.name, phone: assigneeMember.whatsapp, message: msgGrupo }] : [];
    window.pushSystemNotification({
      eventKey: `order_pix_paid_${order.id}`,
      severity: 'important',
      category: 'pedido',
      title: `PIX confirmado: ${codeLabel}`,
      body: `${order.client} (${brl((order.unitPrice || 0) * (order.qty || 1))}) — liberado para produção por ${confirmedBy}.`,
      targetAudience: order.assigneeId ? `member:${order.assigneeId}` : 'all',
      entityType: 'order',
      entityId: order.id,
      origin: confirmedBy,
      whatsappGroupMessage: msgGrupo,
      whatsappTargets: waTargets,
    });
  }

  if (window.logAudit) {
    window.logAudit('update', 'Produção', `Confirmou recebimento do PIX do pedido ${codeLabel} (${order.client})`);
  }

  persist();
  renderProductionBoard();
  toast(`✅ PIX do pedido ${codeLabel} confirmado! Cliente e equipe notificados.`);
};

window._syncStoreOrdersIntoKanban = function (cloudOrders) {
  if (!Array.isArray(cloudOrders) || cloudOrders.length === 0) return;
  let changed = false;
  let newCount = 0;
  let lastNewLabel = '';
  const newlyIngested = [];

  cloudOrders.forEach((docOrder) => {
    if (!docOrder || !docOrder.id) return;
    const existing = state.orders.find((o) => o.storeOrderId === docOrder.id || o.id === docOrder.id);
    if (docOrder.status === 'cancelado') {
      if (existing) {
        state.orders = state.orders.filter((o) => o.id !== existing.id);
        changed = true;
      }
      return;
    }
    if (!existing) {
      const items = Array.isArray(docOrder.items) ? docOrder.items : [];
      const first = items[0] || {};
      const totalQty = items.reduce((s, it) => s + (Number(it.qty) || 1), 0) || 1;
      const totalVal = Number(docOrder.total) || 0;
      const unitPrice = totalQty > 0 ? Math.round((totalVal / totalQty) * 100) / 100 : totalVal;
      const prodName = items.length > 1
        ? `${first.name || 'Pedido Vitrine'} (+${items.length - 1})`
        : (first.name || 'Pedido Vitrine');

      const itemsSummary = items.map((it) => `${it.qty || 1}x ${it.name || 'Peça'} (${it.colorName || 'Padrão'})`).join('; ');
      const addr = docOrder.address;
      const ship = docOrder.shipping;
      const shipTxt = ship && !ship.retirada
        ? `Frete: ${ship.company || ''} ${ship.name || ''} (${ship.price === 0 ? 'Grátis' : brl(ship.price)})`.trim()
        : '';
      const deliveryTxt = docOrder.deliveryMode === 'entrega' && addr
        ? `Entrega: ${addr.street || ''}, ${addr.number || ''}${addr.complement ? ' - ' + addr.complement : ''} - ${addr.neighborhood || ''}, ${addr.city || ''}/${addr.state || ''} (CEP ${addr.cep || ''})`
        : 'Retirada em BH';
      const notes = [
        docOrder.code ? `Vitrine #${docOrder.code}` : 'Vitrine',
        itemsSummary,
        shipTxt,
        deliveryTxt,
      ].filter(Boolean).join(' • ');

      const createdMs = _parseOrderTimestampMs(docOrder.createdAt) || Date.now();
      const createdIso = new Date(createdMs).toISOString();
      const newOrder = {
        id: docOrder.id,
        storeOrderId: docOrder.id,
        orderCode: docOrder.code || '',
        source: 'vitrine',
        client: docOrder.customerName || 'Cliente Vitrine',
        whatsapp: docOrder.customerWhatsapp || '',
        prodId: first.prodId || '',
        prodName,
        color: first.colorName || '',
        qty: totalQty,
        unitPrice,
        channelId: docOrder.paymentMethod === 'card' ? 'card' : 'pix',
        channelName: docOrder.paymentMethod === 'card' ? 'Vitrine (Cartão)' : 'Vitrine (PIX)',
        paymentStatus: docOrder.paymentStatus || (docOrder.status === 'enviado' ? 'pago' : 'aguardando_pagamento'),
        status: docOrder.status || 'afazer',
        notes,
        assigneeId: '',
        assigneeName: '',
        observations: Array.isArray(docOrder.observations) ? docOrder.observations : [],
        stageEnteredAt: createdIso,
        stageHistory: [{ stage: docOrder.status || 'afazer', at: createdIso, by: 'Vitrine 3DEMIX' }],
        date: formatBrasiliaDateTime(createdMs).split(' ')[0] || new Date(createdMs).toLocaleDateString('pt-BR'),
        deadline: formatLocalDateISO(new Date(createdMs + 2 * 86400 * 1000)),
        createdAt: createdMs,
        saleRecorded: docOrder.status === 'enviado',
      };

      if (window.createTaskForOrder) {
        newOrder.linkedTaskId = window.createTaskForOrder(newOrder) || '';
      }

      state.orders.unshift(newOrder);
      newlyIngested.push(newOrder);

      if (typeof upsertCustomer === 'function') {
        upsertCustomer(docOrder.customerName || 'Cliente Vitrine', docOrder.customerWhatsapp || '', docOrder.customerEmail || '');
      }
      changed = true;
      newCount += 1;
      lastNewLabel = docOrder.code ? `#${docOrder.code} (${docOrder.customerName || 'Cliente'})` : (docOrder.customerName || 'Cliente');
    } else {
      if (!existing.storeOrderId) existing.storeOrderId = docOrder.id;
      if (docOrder.code && !existing.orderCode) existing.orderCode = docOrder.code;
      const cloudCreatedMs = _parseOrderTimestampMs(docOrder.createdAt);
      if (cloudCreatedMs && (!existing.createdAt || Math.abs(existing.createdAt - cloudCreatedMs) > 60000)) {
        existing.createdAt = cloudCreatedMs;
        changed = true;
      }
      if (docOrder.paymentStatus && existing.paymentStatus !== docOrder.paymentStatus) {
        existing.paymentStatus = docOrder.paymentStatus;
        changed = true;
      }
      if (Array.isArray(docOrder.observations) && docOrder.observations.length > (existing.observations || []).length) {
        existing.observations = docOrder.observations;
        changed = true;
      }
      if (docOrder.status && existing.status !== docOrder.status) {
        existing.status = docOrder.status;
        existing.stageEnteredAt = new Date().toISOString();
        changed = true;
      }
    }
  });

  if (newlyIngested.length > 0 && window.pushSystemNotification) {
    newlyIngested.forEach((o) => {
      const codeLabel = o.orderCode ? `#${o.orderCode}` : o.client;
      const vitrineOrderMsg = `🛍️ *Novo Pedido na Vitrine 3DEMIX!*\nPedido: *${codeLabel}*\nCliente: *${o.client}*\nPeça: ${o.qty}x ${o.prodName} (${brl(o.unitPrice * o.qty)})\n📌 Já entrou na coluna *A Fazer* e gerou tarefa na equipe.`;
      window.pushSystemNotification({
        eventKey: `order_new_${o.id}`,
        severity: 'important',
        category: 'pedido',
        title: `🛍️ Novo pedido da Vitrine: ${codeLabel}`,
        body: `${o.client} • ${o.qty}x ${o.prodName} (${brl(o.unitPrice * o.qty)}) — tarefa criada automaticamente.`,
        targetAudience: 'all',
        entityType: 'order',
        entityId: o.id,
        origin: 'Vitrine 3DEMIX',
        whatsappGroupMessage: vitrineOrderMsg,
      });
    });
  }

  if (changed) {
    persist();
    renderAll();
    if (window.renderManagerDashboard) window.renderManagerDashboard();
    if (newCount > 0) {
      toast(newCount === 1
        ? `🛍️ Novo pedido da Vitrine na coluna A Fazer: ${lastNewLabel}`
        : `🛍️ ${newCount} novos pedidos da Vitrine recebidos na coluna A Fazer!`);
    }
  }
};

// =========================================================================
// OBSERVAÇÕES COM HISTÓRICO & ATRIBUIÇÃO DE RESPONSÁVEL NOS PEDIDOS (v2.19.0)
// =========================================================================
let activeObsOrderId = null;
let prodKanbanFilter = 'all'; // 'all' | 'mine' | 'unassigned' | 'stale'
let prodKanbanSearch = '';

window.setProdKanbanSearch = function (value) {
  prodKanbanSearch = String(value || '').trim().toLowerCase();
  renderProductionBoard();
};

window.setProdKanbanFilter = function (filter) {
  prodKanbanFilter = filter || 'all';
  ['all', 'mine', 'unassigned', 'stale'].forEach((id) => {
    const btn = document.getElementById('prodFilter-' + id);
    if (!btn) return;
    const active = id === prodKanbanFilter;
    btn.className = active
      ? 'px-3 py-1.5 rounded-xl text-xs font-bold bg-[var(--primary)] text-[var(--primary-foreground)] cursor-pointer whitespace-nowrap'
      : 'px-3 py-1.5 rounded-xl text-xs font-semibold bg-[var(--secondary)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] cursor-pointer whitespace-nowrap';
  });
  renderProductionBoard();
};

window.openOrderObservationsModal = function (orderId) {
  const order = state.orders.find((o) => o.id === orderId);
  if (!order) return;
  activeObsOrderId = orderId;
  if (!Array.isArray(order.observations)) order.observations = [];

  const titleEl = document.getElementById('obsOrderTitle');
  const subEl = document.getElementById('obsOrderSubtitle');
  if (titleEl) {
    titleEl.textContent = `📝 Pedido ${order.orderCode ? '#' + order.orderCode + ' — ' : ''}${order.client}`;
  }
  if (subEl) {
    subEl.textContent = `${order.qty}x ${order.prodName} • ${brl(order.unitPrice * order.qty)} • Etapa: ${order.status}`;
  }

  const sel = document.getElementById('obsOrderAssignee');
  if (sel) {
    const team = Array.isArray(state.team) ? state.team.filter((m) => m.active !== false) : [];
    sel.innerHTML = '<option value="">Sem responsável definido</option>' + team.map((m) => `<option value="${escapeHtml(m.id)}">${escapeHtml(m.name)} (${escapeHtml(m.role || 'Equipe')})</option>`).join('');
    sel.value = order.assigneeId || '';
  }

  const txt = document.getElementById('obsNewText');
  if (txt) txt.value = '';
  const vis = document.getElementById('obsVisibleToCustomer');
  if (vis) vis.checked = true;
  const not = document.getElementById('obsNotifyCustomer');
  if (not) not.checked = true;

  renderOrderObservationsList(order);
  const modal = document.getElementById('orderObsModal');
  if (modal) modal.classList.remove('hidden');
};

window.closeOrderObservationsModal = function () {
  activeObsOrderId = null;
  const modal = document.getElementById('orderObsModal');
  if (modal) modal.classList.add('hidden');
};

function renderOrderObservationsList(order) {
  const listEl = document.getElementById('obsHistoryList');
  if (!listEl) return;
  const obs = Array.isArray(order.observations) ? order.observations : [];
  if (obs.length === 0) {
    listEl.innerHTML = '<div class="text-xs text-[var(--muted-foreground)] text-center py-4 bg-[var(--background)] rounded-xl border border-dashed border-[var(--border)]">Nenhuma observação registrada ainda. Adicione abaixo uma atualização para o cliente ou nota interna.</div>';
    return;
  }
  listEl.innerHTML = [...obs].reverse().map((item) => {
    const dt = item.createdAt ? new Date(item.createdAt).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' }) : '';
    const visBadge = item.visibleToCustomer !== false
      ? '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">👁️ Visível ao cliente</span>'
      : '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[var(--secondary)] text-[var(--muted-foreground)]">🔒 Nota interna</span>';
    return `
      <div class="p-3 rounded-xl bg-[var(--background)] border border-[var(--border)] space-y-1 text-xs">
        <div class="flex items-center justify-between gap-2 flex-wrap">
          <div class="flex items-center gap-1.5 flex-wrap">
            <strong class="text-[var(--foreground)]">${escapeHtml(item.authorName || 'Equipe 3DEMIX')}</strong>
            ${visBadge}
            ${item.notifiedCustomer ? '<span class="text-[10px] text-emerald-600 font-semibold">💬 WhatsApp enfileirado</span>' : ''}
          </div>
          <span class="text-[10px] text-[var(--muted-foreground)]">${escapeHtml(dt)}</span>
        </div>
        <p class="text-xs text-[var(--foreground)] leading-relaxed whitespace-pre-line">${escapeHtml(item.text)}</p>
      </div>`;
  }).join('');
}

window.assignOrderMemberFromModal = function () {
  if (!activeObsOrderId) return;
  const order = state.orders.find((o) => o.id === activeObsOrderId);
  if (!order) return;
  const memberId = document.getElementById('obsOrderAssignee')?.value || '';
  const member = memberId && Array.isArray(state.team) ? state.team.find((m) => m.id === memberId) : null;
  const prevId = order.assigneeId || '';
  order.assigneeId = member ? member.id : '';
  order.assigneeName = member ? member.name : '';

  // Sincroniza responsável na tarefa vinculada, se houver
  if (order.linkedTaskId && Array.isArray(state.tasks)) {
    const t = state.tasks.find((x) => x.id === order.linkedTaskId);
    if (t) {
      t.assigneeId = order.assigneeId;
      t.assigneeName = order.assigneeName;
    }
  }

  if (window.logAudit) {
    window.logAudit('update', 'Produção', `Atribuiu pedido ${order.orderCode ? '#' + order.orderCode : order.client} para ${order.assigneeName || 'Sem responsável'}`);
  }
  if (member && member.id !== prevId && window.pushSystemNotification) {
    const op = window.getActiveOperator ? window.getActiveOperator() : null;
    const codeLabel = order.orderCode ? `#${order.orderCode}` : order.client;
    window.pushSystemNotification({
      eventKey: `order_assign_${order.id}_${member.id}`,
      severity: 'important',
      category: 'pedido',
      title: `Pedido atribuído a você: ${codeLabel}`,
      body: `${order.client} • ${order.qty}x ${order.prodName} (${brl(order.unitPrice * order.qty)})`,
      targetAudience: `member:${member.id}`,
      entityType: 'order',
      entityId: order.id,
      origin: op ? op.name : 'Gerência',
      whatsappTargets: member.whatsapp ? [{
        name: member.name,
        phone: member.whatsapp,
        message: `👤 *Pedido Atribuído — 3DEMIX*\nPedido *${codeLabel}* (${order.client} • ${order.qty}x ${order.prodName}) foi atribuído para você na aba Produção.`
      }] : [],
    });
  }
  persist();
  renderAll();
  if (window.renderManagerDashboard) window.renderManagerDashboard();
  toast(member ? `Responsável definido: ${member.name}` : 'Responsável removido do pedido.');
};

window.confirmAddOrderObservation = function () {
  if (!activeObsOrderId) return;
  const order = state.orders.find((o) => o.id === activeObsOrderId);
  if (!order) return;

  const text = (document.getElementById('obsNewText')?.value || '').trim();
  if (!text) {
    toast('Digite uma observação antes de salvar.');
    return;
  }
  const visibleToCustomer = Boolean(document.getElementById('obsVisibleToCustomer')?.checked);
  const notifyCustomer = visibleToCustomer && Boolean(document.getElementById('obsNotifyCustomer')?.checked);
  const op = window.getActiveOperator ? window.getActiveOperator() : null;

  const obsEntry = {
    id: 'obs_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 5),
    text,
    authorId: op ? op.id : '',
    authorName: op ? op.name : 'Equipe 3DEMIX',
    authorRole: op ? (op.role || (op.isAdmin ? 'Administrador' : 'Operador')) : 'Equipe',
    visibleToCustomer,
    notifiedCustomer: notifyCustomer && Boolean(order.whatsapp),
    createdAt: new Date().toISOString(),
  };

  if (!Array.isArray(order.observations)) order.observations = [];
  order.observations.push(obsEntry);

  if (window.logAudit) {
    window.logAudit('update', 'Produção', `Adicionou observação ${visibleToCustomer ? '(visível ao cliente)' : '(interna)'} no pedido de ${order.client}: "${text.slice(0, 80)}"`);
  }

  // Sincroniza observações visíveis em store_orders/{id} e enfileira aviso no robô WhatsApp
  if (window._onOrderObservationAdded) {
    window._onOrderObservationAdded(order, obsEntry, notifyCustomer);
  }

  if (window.pushSystemNotification) {
    const codeLabel = order.orderCode ? `#${order.orderCode}` : order.client;
    const obsMsg = `📝 *Observação no Pedido ${codeLabel} — 3DEMIX*\nCliente: *${order.client}*\n💬 "${text.slice(0, 300)}"\n👁️ ${obsEntry.visibleToCustomer ? 'Visível ao cliente' : 'Nota interna da equipe'}\n✍️ Por: ${obsEntry.authorName}`;
    const teamList = Array.isArray(state.team) ? state.team : [];
    const assigneeMember = order.assigneeId ? teamList.find((m) => m.id === order.assigneeId && m.active !== false && m.whatsapp) : null;
    const waTargets = assigneeMember ? [{ name: assigneeMember.name, phone: assigneeMember.whatsapp, message: obsMsg }] : [];
    window.pushSystemNotification({
      eventKey: `order_obs_${obsEntry.id}`,
      severity: 'info',
      category: 'pedido',
      title: `Nova observação no pedido ${codeLabel}`,
      body: `${obsEntry.authorName}: "${text.slice(0, 120)}"`,
      targetAudience: order.assigneeId ? `member:${order.assigneeId}` : 'all',
      entityType: 'order',
      entityId: order.id,
      origin: obsEntry.authorName,
      whatsappGroupMessage: obsMsg,
      whatsappTargets: waTargets,
    });
  }

  document.getElementById('obsNewText').value = '';
  persist();
  renderOrderObservationsList(order);
  renderProductionBoard();
  toast(notifyCustomer && order.whatsapp ? 'Observação salva, publicada ao cliente e enviada para a fila do WhatsApp!' : 'Observação salva no histórico do pedido!');
};

function advanceOrderStatus(orderId) {
  const order = state.orders.find((o) => o.id === orderId);
  if (!order) return;
  const stage = ORDER_STAGES.find((s) => s.id === order.status);
  if (!stage || !stage.next) return;
  moveOrderToStage(orderId, stage.next);
}

function retreatOrderStatus(orderId) {
  const order = state.orders.find((o) => o.id === orderId);
  if (!order) return;
  const stage = ORDER_STAGES.find((s) => s.id === order.status);
  if (!stage || !stage.prev) return;
  moveOrderToStage(orderId, stage.prev);
}

function onOrderDragStart(ev, orderId) {
  draggedOrderId = orderId;
  if (ev.dataTransfer) {
    ev.dataTransfer.effectAllowed = 'move';
    ev.dataTransfer.setData('text/plain', orderId);
  }
  if (ev.currentTarget) ev.currentTarget.classList.add('kanban-card-dragging');
}

function onOrderDragEnd(ev) {
  draggedOrderId = null;
  if (ev.currentTarget) ev.currentTarget.classList.remove('kanban-card-dragging');
  document.querySelectorAll('.kanban-col-over').forEach((el) => el.classList.remove('kanban-col-over'));
}

function onKanbanDragOver(ev) {
  ev.preventDefault();
  if (ev.dataTransfer) ev.dataTransfer.dropEffect = 'move';
  if (ev.currentTarget) ev.currentTarget.classList.add('kanban-col-over');
}

function onKanbanDragLeave(ev) {
  if (ev.currentTarget && !ev.currentTarget.contains(ev.relatedTarget)) {
    ev.currentTarget.classList.remove('kanban-col-over');
  }
}

function onKanbanDrop(ev, targetStageId) {
  ev.preventDefault();
  if (ev.currentTarget) ev.currentTarget.classList.remove('kanban-col-over');
  const orderId = (ev.dataTransfer && ev.dataTransfer.getData('text/plain')) || draggedOrderId;
  draggedOrderId = null;
  if (orderId) moveOrderToStage(orderId, targetStageId);
}

function updateProdMonitorClock() {
  const txt = document.getElementById('prodMonitorClockText');
  if (!txt) return;
  const now = new Date();
  const timeStr = now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const dateStr = now.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' });
  txt.textContent = `AO VIVO • ${dateStr} • ${timeStr}`;
}

let prodFullscreenActive = false;

function syncProductionFullscreenUI() {
  const wrap = document.getElementById('productionMonitorWrap');
  const btn = document.getElementById('btnProdFullscreen');
  const clock = document.getElementById('prodMonitorClock');

  if (!document.fullscreenElement && !isProdFallbackFullscreen && prodFullscreenActive) {
    prodFullscreenActive = false;
  }
  const active = prodFullscreenActive || isProdFallbackFullscreen;

  if (wrap) wrap.classList.toggle('prod-monitor-fullscreen', active);
  if (btn) btn.textContent = active ? '✕ Sair da Tela Cheia' : '📺 Tela Cheia';
  if (clock) clock.classList.toggle('hidden', !active);

  if (active) {
    updateProdMonitorClock();
    if (!prodMonitorClockTimer) prodMonitorClockTimer = setInterval(updateProdMonitorClock, 1000);
    if (!prodMonitorRefreshTimer) prodMonitorRefreshTimer = setInterval(renderProductionBoard, 60000);
  } else {
    if (prodMonitorClockTimer) { clearInterval(prodMonitorClockTimer); prodMonitorClockTimer = null; }
    if (prodMonitorRefreshTimer) { clearInterval(prodMonitorRefreshTimer); prodMonitorRefreshTimer = null; }
  }
}

function exitProductionFullscreen() {
  prodFullscreenActive = false;
  isProdFallbackFullscreen = false;
  if (document.fullscreenElement && document.exitFullscreen) {
    document.exitFullscreen().catch(() => {});
  }
  syncProductionFullscreenUI();
}

function toggleProductionFullscreen() {
  const isActive = prodFullscreenActive || isProdFallbackFullscreen;
  if (isActive) {
    exitProductionFullscreen();
    return;
  }
  const rootEl = document.documentElement;
  if (rootEl && rootEl.requestFullscreen) {
    prodFullscreenActive = true;
    rootEl.requestFullscreen().then(() => {
      isProdFallbackFullscreen = false;
      syncProductionFullscreenUI();
    }).catch(() => {
      isProdFallbackFullscreen = true;
      syncProductionFullscreenUI();
    });
  } else {
    prodFullscreenActive = true;
    isProdFallbackFullscreen = true;
    syncProductionFullscreenUI();
  }
}

document.addEventListener('fullscreenchange', syncProductionFullscreenUI);

let activeCancelOrderId = null;

window.openCancelOrderModal = function (orderId) {
  const order = state.orders.find((o) => o.id === orderId);
  if (!order) return;
  activeCancelOrderId = orderId;
  const codeLabel = order.orderCode ? `#${order.orderCode} — ` : '';
  const titleEl = document.getElementById('cancelOrderTitle');
  const subEl = document.getElementById('cancelOrderSubtitle');
  const reasonEl = document.getElementById('cancelOrderReason');
  const notifyEl = document.getElementById('cancelOrderNotifyWa');
  if (titleEl) titleEl.textContent = `❌ Cancelar Pedido ${codeLabel}${order.client || ''}`;
  if (subEl) subEl.textContent = `${order.qty || 1}x ${order.prodName || 'Peça'} • ${brl((order.unitPrice || 0) * (order.qty || 1))}`;
  if (reasonEl) reasonEl.value = '';
  if (notifyEl) notifyEl.checked = true;
  document.getElementById('cancelOrderModal')?.classList.remove('hidden');
  setTimeout(() => reasonEl && reasonEl.focus(), 50);
};

window.closeCancelOrderModal = function () {
  activeCancelOrderId = null;
  document.getElementById('cancelOrderModal')?.classList.add('hidden');
};

window.pickCancelOrderReason = function (text) {
  const reasonEl = document.getElementById('cancelOrderReason');
  if (!reasonEl) return;
  reasonEl.value = text;
  reasonEl.focus();
};

window.confirmCancelOrder = function () {
  if (!activeCancelOrderId) return;
  const target = state.orders.find((o) => o.id === activeCancelOrderId);
  if (!target) {
    window.closeCancelOrderModal();
    return;
  }
  const reasonEl = document.getElementById('cancelOrderReason');
  const reason = (reasonEl ? reasonEl.value : '').trim();
  if (!reason) {
    toast('Informe o motivo do cancelamento antes de confirmar.');
    if (reasonEl) reasonEl.focus();
    return;
  }
  const notifyCustomer = Boolean(document.getElementById('cancelOrderNotifyWa')?.checked);
  const op = window.getActiveOperator ? window.getActiveOperator() : null;
  const canceledBy = op ? op.name : 'Equipe 3DEMIX';
  const codeLabel = target.orderCode ? `#${target.orderCode}` : target.client;

  // 1. Remove o pedido do Kanban ativo
  state.orders = state.orders.filter((o) => o.id !== target.id);

  // 2. Remove tarefa vinculada (se existir) para ninguém imprimir a peça por engano
  if (Array.isArray(state.tasks)) {
    state.tasks = state.tasks.filter((t) => t.id !== target.linkedTaskId && t.linkedOrderId !== target.id);
  }

  // 3. Atualiza store_orders/{id} (status: 'cancelado') + avisa cliente via Robô WhatsApp
  if (window._onOrderCanceled) {
    window._onOrderCanceled(target, reason, notifyCustomer, canceledBy);
  }

  // 4. Notifica no Grupo 3DEMIX EQUIPE + privado do responsável (se atribuído)
  if (window.pushSystemNotification) {
    const cancelGroupMsg = `❌ *Pedido Cancelado — 3DEMIX*\nPedido: *${codeLabel}* (${target.client})\nPeça: ${target.qty || 1}x ${target.prodName}\n📌 Motivo: *${reason}*\n✍️ Cancelado por: ${canceledBy}`;
    const teamList = Array.isArray(state.team) ? state.team : [];
    const assigneeMember = target.assigneeId ? teamList.find((m) => m.id === target.assigneeId && m.active !== false && m.whatsapp) : null;
    const waTargets = assigneeMember ? [{ name: assigneeMember.name, phone: assigneeMember.whatsapp, message: cancelGroupMsg }] : [];
    window.pushSystemNotification({
      eventKey: `order_cancel_${target.id}`,
      severity: 'important',
      category: 'pedido',
      title: `Pedido cancelado: ${codeLabel}`,
      body: `${target.client} (${target.qty || 1}x ${target.prodName}) • Motivo: ${reason}`,
      targetAudience: 'all',
      entityType: 'order',
      entityId: target.id,
      origin: canceledBy,
      whatsappGroupMessage: cancelGroupMsg,
      whatsappTargets: waTargets,
    });
  }

  if (window.logAudit) {
    window.logAudit('delete', 'Produção', `Cancelou pedido ${codeLabel} (${target.qty}x ${target.prodName}) — Motivo: ${reason}`);
  }

  window.closeCancelOrderModal();
  persist();
  renderAll();
  if (window.renderTasksBoard) window.renderTasksBoard();
  if (window.renderManagerDashboard) window.renderManagerDashboard();
  toast(notifyCustomer && target.whatsapp
    ? `Pedido ${codeLabel} cancelado! Cliente e grupo avisados via Robô WhatsApp.`
    : `Pedido ${codeLabel} cancelado e registrado no histórico.`);
};

function deleteOrder(orderId) {
  window.openCancelOrderModal(orderId);
}

let archivedOrdersExpanded = false;

function toggleArchivedOrdersPanel() {
  archivedOrdersExpanded = !archivedOrdersExpanded;
  renderArchivedOrdersSection();
}

function archiveOrder(orderId) {
  const o = state.orders.find((x) => x.id === orderId);
  if (!o) return;
  o.archived = true;
  o.archivedAt = Date.now();
  if (window.logAudit) {
    window.logAudit('update', 'Produção', `Arquivou pedido ${o.orderCode ? '#' + o.orderCode + ' ' : ''}(${o.client} — ${o.prodName}) no histórico`);
  }
  persist();
  renderProductionBoard();
  toast('Pedido movido para o Histórico recolhido.');
}

function archiveAllSentOrders() {
  const sent = state.orders.filter((o) => o.status === 'enviado' && !o.archived);
  if (sent.length === 0) return;
  const now = Date.now();
  sent.forEach((o) => {
    o.archived = true;
    o.archivedAt = now;
  });
  if (window.logAudit) {
    window.logAudit('update', 'Produção', `Arquivou ${sent.length} pedido(s) enviado(s) no histórico`);
  }
  persist();
  renderProductionBoard();
  toast(`${sent.length} ${sent.length === 1 ? 'pedido enviado movido' : 'pedidos enviados movidos'} para o Histórico!`);
}

function unarchiveOrder(orderId) {
  const o = state.orders.find((x) => x.id === orderId);
  if (!o) return;
  o.archived = false;
  delete o.archivedAt;
  if (window.logAudit) {
    window.logAudit('update', 'Produção', `Restaurou pedido ${o.orderCode ? '#' + o.orderCode + ' ' : ''}(${o.client} — ${o.prodName}) para a coluna Enviado`);
  }
  persist();
  renderProductionBoard();
  toast('Pedido restaurado para a coluna Enviado.');
}

function renderArchivedOrdersSection() {
  const section = document.getElementById('archivedOrdersSection');
  const countEl = document.getElementById('archivedOrdersCount');
  const chevronEl = document.getElementById('archivedOrdersChevron');
  const bodyEl = document.getElementById('archivedOrdersBody');
  if (!section || !bodyEl) return;

  const archivedAll = (state.orders || []).filter((o) => Boolean(o.archived));
  if (archivedAll.length === 0) {
    section.classList.add('hidden');
    return;
  }

  const filtered = archivedAll
    .filter((o) => {
      if (!prodKanbanSearch) return true;
      const hay = [
        o.orderCode ? `#${o.orderCode}` : '',
        o.orderCode || '',
        o.client || '',
        o.prodName || '',
        o.notes || '',
        o.assigneeName || '',
        o.whatsapp || '',
      ].join(' ').toLowerCase();
      return hay.includes(prodKanbanSearch);
    })
    .sort((a, b) => (b.archivedAt || b.createdAt || 0) - (a.archivedAt || a.createdAt || 0));

  section.classList.remove('hidden');
  if (countEl) {
    countEl.textContent = prodKanbanSearch
      ? `${filtered.length} de ${archivedAll.length}`
      : String(archivedAll.length);
  }

  const shouldOpen = archivedOrdersExpanded || (Boolean(prodKanbanSearch) && filtered.length > 0);
  if (chevronEl) chevronEl.textContent = shouldOpen ? '▲ Recolher' : '▼ Mostrar';
  bodyEl.classList.toggle('hidden', !shouldOpen);
  if (!shouldOpen) return;

  if (filtered.length === 0) {
    bodyEl.innerHTML = '<div class="text-xs text-[var(--muted-foreground)] text-center py-4">Nenhum pedido arquivado corresponde à busca.</div>';
    return;
  }

  bodyEl.innerHTML = filtered.map((o) => {
    const createdBr = formatBrasiliaDateTime(o.createdAt || o.stageEnteredAt);
    const archivedBr = o.archivedAt ? formatBrasiliaDateTime(o.archivedAt) : '';
    const isInternal = Boolean(o.isInternalUse);
    const internalMeta = isInternal ? (INTERNAL_USE_TYPES[o.internalUseType] || INTERNAL_USE_TYPES.uso_proprio) : null;
    const prodThumb = getOrderProductImage(o);
    const obsCount = Array.isArray(o.observations) ? o.observations.length : 0;
    return `
      <div class="p-2.5 sm:p-3 rounded-xl bg-[var(--card)] border border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
        <div class="flex items-center gap-2.5 min-w-0">
          ${prodThumb ? `
            <div onmouseenter="showOrderThumbZoom('${o.id}', event)" onmouseleave="hideCalcGalleryZoom()" class="w-9 h-9 rounded-lg bg-white border border-[var(--border)] overflow-hidden shrink-0 flex items-center justify-center p-0.5 cursor-zoom-in">
              <img src="${prodThumb}" alt="${escapeHtml(o.prodName)}" class="w-full h-full object-contain" />
            </div>
          ` : ''}
          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-1.5">
              ${o.orderCode ? `<span class="font-mono text-[10px] font-bold text-[var(--primary)]">#${escapeHtml(o.orderCode)}</span>` : ''}
              <span class="font-bold text-[var(--foreground)] truncate">${escapeHtml(o.client)}</span>
              ${isInternal ? `<span class="px-1.5 py-0.5 rounded-full text-[10px] font-bold ${internalMeta.badgeCls}">${internalMeta.label}</span>` : ''}
            </div>
            <div class="text-[11px] font-semibold text-[var(--primary)] truncate">${o.qty}x ${escapeHtml(o.prodName)}</div>
            <div class="text-[10px] text-[var(--muted-foreground)] tabular-nums">
              ${createdBr ? `🕒 Pedido ${createdBr}` : ''}${archivedBr ? ` • 📦 Arquivado ${archivedBr}` : ''}
            </div>
          </div>
        </div>
        <div class="flex items-center justify-between sm:justify-end gap-2 shrink-0">
          <span class="font-extrabold tabular-nums text-[var(--foreground)]">${brl((Number(o.unitPrice) || 0) * (Number(o.qty) || 1))}</span>
          <div class="flex items-center gap-1">
            <button type="button" onclick="openOrderObservationsModal('${o.id}')" title="Ver observações do pedido" class="px-2 py-1.5 rounded-lg text-[11px] font-bold ${obsCount > 0 ? 'bg-amber-500/20 text-amber-800 dark:text-amber-200' : 'bg-[var(--secondary)] text-[var(--foreground)]'} hover:opacity-90 cursor-pointer">📝${obsCount > 0 ? ` ${obsCount}` : ''}</button>
            <button type="button" onclick="unarchiveOrder('${o.id}')" title="Voltar este pedido para a coluna Enviado" class="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-[var(--secondary)] text-[var(--foreground)] hover:border-[var(--primary)] border border-[var(--border)] cursor-pointer whitespace-nowrap">↩️ Voltar</button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function renderProductionBoard() {
  renderProductionThermometer();

  const board = document.getElementById('kanbanBoard');
  if (!board) return;
  const activeOp = window.getActiveOperator ? window.getActiveOperator() : null;

  board.innerHTML = ORDER_STAGES.map((st) => {
    // Ordena pedidos ativos por urgência de prazo (mais atrasados primeiro); exclui pedidos arquivados
    const items = state.orders
      .filter((o) => {
        if (o.archived) return false;
        if (o.status !== st.id) return false;
        if (prodKanbanFilter === 'mine' && !(activeOp && o.assigneeId === activeOp.id)) return false;
        if (prodKanbanFilter === 'unassigned' && !(o.status !== 'enviado' && !o.assigneeId)) return false;
        if (prodKanbanFilter === 'stale' && !(window.isOrderStaleMeta && window.isOrderStaleMeta(o).stale)) return false;
        if (prodKanbanSearch) {
          const hay = [
            o.orderCode ? `#${o.orderCode}` : '',
            o.orderCode || '',
            o.client || '',
            o.prodName || '',
            o.notes || '',
            o.assigneeName || '',
            o.whatsapp || '',
          ].join(' ').toLowerCase();
          if (!hay.includes(prodKanbanSearch)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (st.id === 'enviado') return (b.createdAt || 0) - (a.createdAt || 0);
        const da = a.deadline || '9999-12-31';
        const db = b.deadline || '9999-12-31';
        return da.localeCompare(db);
      });

    return `
      <div class="friendly-card p-3.5 space-y-3 flex flex-col min-h-[260px] transition-colors"
           ondragover="onKanbanDragOver(event)"
           ondragleave="onKanbanDragLeave(event)"
           ondrop="onKanbanDrop(event, '${st.id}')">
        <div class="flex items-center justify-between gap-2 pb-2 border-b border-[var(--border)]">
          <div class="flex items-center gap-2 min-w-0">
            <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${st.color}"></span>
            <h3 class="text-xs font-extrabold uppercase tracking-wide truncate">${st.label}</h3>
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            ${st.id === 'enviado' && items.length > 0
              ? `<button type="button" onclick="archiveAllSentOrders()" title="Mover todos os pedidos enviados para o histórico recolhido" class="px-2 py-0.5 rounded-lg text-[10px] font-bold bg-[var(--secondary)] text-[var(--foreground)] border border-[var(--border)] hover:border-[var(--primary)] transition cursor-pointer whitespace-nowrap">📦 Arquivar todos</button>`
              : ''}
            <span class="text-xs font-bold px-2 py-0.5 rounded-full bg-[var(--secondary)] text-[var(--primary)] tabular-nums">${items.length}</span>
          </div>
        </div>
        <div class="space-y-2.5 flex-1">
          ${items.length === 0
            ? `<div class="h-full min-h-[120px] flex items-center justify-center rounded-xl border border-dashed border-[var(--border)] text-xs text-[var(--muted-foreground)] text-center px-3 py-6">Arraste um pedido para cá</div>`
            : items.map((o) => {
                const dm = getOrderDeadlineMeta(o);
                const staleMeta = window.isOrderStaleMeta ? window.isOrderStaleMeta(o) : { stale: false, hours: 0 };
                const obsCount = Array.isArray(o.observations) ? o.observations.length : 0;
                const createdBr = formatBrasiliaDateTime(o.createdAt || o.stageEnteredAt);
                const isPixPaid = o.paymentStatus === 'pago';
                const isInternal = Boolean(o.isInternalUse);
                const internalMeta = isInternal ? (INTERNAL_USE_TYPES[o.internalUseType] || INTERNAL_USE_TYPES.uso_proprio) : null;
                const prodThumb = getOrderProductImage(o);
                const orderFils = getOrderFilaments(o);
                const orderFilChips = orderFils.map((f) => {
                  const fil = getFilament(f.filId);
                  return `<span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-[var(--card)] border border-[var(--border)] text-[10px] font-semibold text-[var(--foreground)]"><span class="w-2 h-2 rounded-full border border-black/15 shrink-0" style="background:${fil.color || '#94a3b8'}"></span><span class="truncate max-w-[110px]">${escapeHtml(fil.name.split('(')[0].trim())}</span><span class="text-[var(--muted-foreground)]">${Math.round(f.weight * (Number(o.qty) || 1))}g</span></span>`;
                }).join('');
                const prodMatch = state.catalog.find((p) => p.id === o.prodId || p.name === o.prodName);
                const hasLocalFile = Boolean(prodMatch && prodMatch.localFilePath);
                return `
                  <div draggable="true"
                       ondragstart="hideCalcGalleryZoom(); onOrderDragStart(event, '${o.id}')"
                       ondragend="onOrderDragEnd(event)"
                       class="kanban-card p-3 rounded-xl bg-[var(--background)] border ${staleMeta.stale ? 'border-red-500 ring-1 ring-red-500/30' : dm.borderClass} space-y-2 text-xs shadow-xs">
                    <div class="flex items-start justify-between gap-2">
                      <div class="min-w-0">
                        <div class="font-bold text-[var(--foreground)] truncate">⋮⋮ ${o.orderCode ? `<span class="font-mono text-[10px] text-[var(--primary)]">#${escapeHtml(o.orderCode)}</span> ` : ''}${escapeHtml(o.client)}</div>
                        <div class="text-[11px] text-[var(--muted-foreground)]">${escapeHtml(o.channelName || 'Direto')} • ${o.qty}x${dm.estHours > 0 ? ` • ⏱️ ${formatHoursShort(dm.estHours)}` : ''}</div>
                        ${createdBr ? `<div class="text-[10px] font-semibold text-[var(--muted-foreground)] tabular-nums mt-0.5">🕒 Pedido em ${createdBr}</div>` : ''}
                      </div>
                      <button onclick="deleteOrder('${o.id}')" class="text-[var(--error)] hover:opacity-80 cursor-pointer shrink-0" title="Cancelar pedido">✕</button>
                    </div>
                    <div class="flex items-center gap-2">
                      ${prodThumb ? `
                        <div onmouseenter="showOrderThumbZoom('${o.id}', event)" onmouseleave="hideCalcGalleryZoom()" class="w-9 h-9 rounded-lg bg-white border border-[var(--border)] overflow-hidden shrink-0 flex items-center justify-center p-0.5 cursor-zoom-in">
                          <img src="${prodThumb}" alt="${escapeHtml(o.prodName)}" class="w-full h-full object-contain" />
                        </div>
                      ` : ''}
                      <div class="font-semibold text-[var(--primary)] leading-snug min-w-0">${escapeHtml(o.prodName)}</div>
                    </div>
                    ${orderFilChips ? `<div class="flex flex-wrap items-center gap-1">${orderFilChips}</div>` : ''}
                    <div class="flex flex-wrap items-center gap-1.5 text-[10px]">
                      <button type="button" onclick="openOrderObservationsModal('${o.id}')" class="px-2 py-0.5 rounded-full font-bold cursor-pointer ${o.assigneeName ? 'bg-sky-500/15 text-sky-700 dark:text-sky-300' : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'}">${o.assigneeName ? `👤 ${escapeHtml(o.assigneeName)}` : '⚠️ Sem resp.'}</button>
                      ${isInternal
                        ? `<span class="px-2 py-0.5 rounded-full font-bold ${internalMeta.badgeCls}">${internalMeta.label} • Preço de custo</span>`
                        : (isPixPaid
                          ? `<span class="px-2 py-0.5 rounded-full font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">✅ PIX confirmado</span>`
                          : `<button type="button" onclick="confirmOrderPixPayment('${o.id}')" title="Clique após conferir o comprovante PIX recebido" class="px-2 py-0.5 rounded-full font-bold cursor-pointer bg-amber-500/20 text-amber-800 dark:text-amber-200 hover:opacity-85">⏳ Aguardando PIX • Confirmar</button>`)
                      }
                      ${staleMeta.stale ? `<span class="px-2 py-0.5 rounded-full font-extrabold bg-red-500/15 text-red-700 dark:text-red-300">🚨 Parado ${staleMeta.hours}h</span>` : ''}
                    </div>
                    ${o.notes ? `<div class="text-[11px] text-[var(--muted-foreground)] bg-[var(--card)] px-2 py-1 rounded-lg border border-[var(--border)]">🎨 ${escapeHtml(o.notes)}</div>` : ''}
                    <div class="flex flex-wrap items-center justify-between gap-1.5 text-[11px] tabular-nums">
                      <span class="text-[var(--muted-foreground)]">${isInternal ? 'Custo:' : 'Total:'} <strong class="text-[var(--foreground)]">${brl(o.unitPrice * o.qty)}</strong></span>
                      <span class="px-2 py-0.5 rounded-full font-bold text-[10px] ${dm.badgeClass}">${dm.label}${o.deadline ? ` (${o.deadline.split('-').reverse().slice(0, 2).join('/')})` : ''}</span>
                    </div>
                    <div class="flex items-center gap-1 pt-1">
                      ${st.prev ? `<button onclick="retreatOrderStatus('${o.id}')" title="Voltar para etapa anterior" class="px-2 py-1.5 rounded-lg text-[11px] font-bold bg-[var(--secondary)] text-[var(--foreground)] hover:opacity-90 cursor-pointer">◀</button>` : ''}
                      ${st.next ? `<button onclick="advanceOrderStatus('${o.id}')" class="flex-1 py-1.5 px-2 rounded-lg text-[11px] font-bold bg-[var(--primary)] text-[var(--primary-foreground)] hover:opacity-90 cursor-pointer truncate">${st.nextLabel}</button>` : `<span class="flex-1 text-center py-1 rounded-lg text-[11px] font-bold bg-[var(--success)]/15 text-[var(--success)]">${isInternal ? '✓ Uso interno concluído' : '✓ Venda lançada'}</span>`}
                      ${st.id === 'enviado' ? `<button onclick="archiveOrder('${o.id}')" title="Arquivar pedido no histórico recolhido" class="px-2 py-1.5 rounded-lg text-[11px] font-bold bg-[var(--secondary)] text-[var(--foreground)] hover:opacity-90 cursor-pointer">📦</button>` : ''}
                      <button onclick="openEditOrderModal('${o.id}')" title="Editar pedido (filamento/cor, qtd, valor, prazo)" class="px-2 py-1.5 rounded-lg text-[11px] font-bold bg-[var(--secondary)] text-[var(--foreground)] hover:opacity-90 cursor-pointer">✏️</button>
                      <button onclick="openOrderObservationsModal('${o.id}')" title="Observações & Responsável do pedido" class="px-2 py-1.5 rounded-lg text-[11px] font-bold ${obsCount > 0 ? 'bg-amber-500/20 text-amber-800 dark:text-amber-200' : 'bg-[var(--secondary)] text-[var(--foreground)]'} hover:opacity-90 cursor-pointer">📝${obsCount > 0 ? ` ${obsCount}` : ''}</button>
                      ${hasLocalFile ? `<button onclick="openLocalPrintFile('${prodMatch.id}')" title="Abrir arquivo 3D no Bambu Studio" class="px-2 py-1.5 rounded-lg text-[11px] font-bold bg-[var(--secondary)] text-[var(--primary)] hover:opacity-90 cursor-pointer">📂</button>` : ''}
                      <button onclick="printOrderTicket('${o.id}')" title="Imprimir ficha de produção 80mm (Epson TM-T20)" class="px-2 py-1.5 rounded-lg text-[11px] font-bold bg-[var(--secondary)] text-[var(--primary)] hover:opacity-90 cursor-pointer">🖨️</button>
                      ${isInternal ? '' : `<button onclick="notifyOrderWhatsApp('${o.id}')" title="Enviar aviso automático de status via Robô WhatsApp" class="px-2 py-1.5 rounded-lg text-[11px] font-bold bg-[#25D366] text-white hover:opacity-90 cursor-pointer">💬</button>`}
                    </div>
                  </div>
                `;
              }).join('')
          }
        </div>
      </div>
    `;
  }).join('');

  renderArchivedOrdersSection();
  renderCustomersCrm();
}

// =========================================================================
// TAB 5: ESTOQUE (PERDA/CONSUMO), DESPESAS & CONFIGURAÇÕES
// =========================================================================
let activeConfigSubtab = 'estoque';

function switchConfigSubtab(sub) {
  activeConfigSubtab = sub || 'estoque';
  ['estoque', 'despesas', 'geral', 'taxas', 'avaliacoes', 'storage'].forEach((id) => {
    const panel = document.getElementById('cfgSub-' + id);
    const btn = document.getElementById('cfgSubBtn-' + id);
    const active = id === activeConfigSubtab;
    if (panel) panel.classList.toggle('hidden', !active);
    if (btn) {
      const hasBadge = id === 'avaliacoes' || id === 'storage';
      btn.className = active
        ? `px-3.5 py-2 rounded-xl text-xs font-bold bg-[var(--primary)] text-[var(--primary-foreground)] transition cursor-pointer whitespace-nowrap${hasBadge ? ' flex items-center gap-1.5' : ''}`
        : `px-3.5 py-2 rounded-xl text-xs font-semibold bg-[var(--secondary)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition cursor-pointer whitespace-nowrap${hasBadge ? ' flex items-center gap-1.5' : ''}`;
    }
  });
  if (activeConfigSubtab === 'storage') {
    refreshStorageUsageUI();
  }
}

let lastStorageReport = null;

async function refreshStorageUsageUI() {
  const listEl = document.getElementById('storageFilesList');
  const alertEl = document.getElementById('storageAlertBanner');
  const badgeEl = document.getElementById('storageQuotaBadge');
  const usedLbl = document.getElementById('storageUsedLabel');
  const pctLbl = document.getElementById('storagePercentLabel');
  const barEl = document.getElementById('storageProgressBar');
  const photosStat = document.getElementById('storagePhotosStat');
  const videosStat = document.getElementById('storageVideosStat');
  const orphansStat = document.getElementById('storageOrphansStat');
  const freeStat = document.getElementById('storageFreeStat');
  const cleanBtn = document.getElementById('btnCleanOrphanMedia');

  if (!window._getStorageUsageReport) {
    if (listEl) listEl.innerHTML = '<div class="text-xs text-[var(--muted-foreground)] py-6 text-center">Faça login com sua conta Google para consultar o Firebase Storage.</div>';
    return;
  }

  if (listEl) listEl.innerHTML = '<div class="text-xs text-[var(--muted-foreground)] py-6 text-center">⏳ Calculando espaço usado no Firebase Storage...</div>';
  const rep = await window._getStorageUsageReport();
  if (!rep || !rep.ok) {
    if (alertEl) {
      alertEl.className = 'p-3 rounded-xl text-xs font-semibold border bg-amber-500/10 border-amber-500/30 text-amber-800 dark:text-amber-200';
      alertEl.textContent = '⚠️ ' + ((rep && rep.error) || 'Não foi possível consultar o Firebase Storage.');
      alertEl.classList.remove('hidden');
    }
    if (listEl) listEl.innerHTML = '<div class="text-xs text-[var(--muted-foreground)] py-6 text-center">Ative o Firebase Storage em Console do Firebase → Build → Storage → Começar e clique em Atualizar Uso.</div>';
    return;
  }

  lastStorageReport = rep;
  const pct = rep.percent || 0;
  if (usedLbl) usedLbl.textContent = `Usado: ${formatBytesBr(rep.totalBytes)} / 5,00 GB`;
  if (pctLbl) pctLbl.textContent = `${pct.toFixed(1).replace('.', ',')}%`;
  if (photosStat) photosStat.textContent = `${rep.photoCount} (${formatBytesBr(rep.photoBytes)})`;
  if (videosStat) videosStat.textContent = `${rep.videoCount} (${formatBytesBr(rep.videoBytes)})`;
  if (orphansStat) orphansStat.textContent = `${rep.orphanCount} (${formatBytesBr(rep.orphanBytes)})`;
  if (freeStat) freeStat.textContent = formatBytesBr(rep.freeBytes);

  if (barEl) {
    barEl.style.width = `${Math.max(pct > 0 ? 2 : 0, Math.min(100, pct))}%`;
    barEl.className = pct >= 90
      ? 'h-full rounded-full bg-red-600 transition-all duration-300'
      : pct >= 70
        ? 'h-full rounded-full bg-amber-500 transition-all duration-300'
        : 'h-full rounded-full bg-emerald-500 transition-all duration-300';
  }

  if (badgeEl) {
    badgeEl.textContent = `${Math.round(pct)}%`;
    badgeEl.className = pct >= 90
      ? 'px-1.5 py-0.5 rounded-full text-[10px] font-black bg-red-600 text-white'
      : pct >= 70
        ? 'px-1.5 py-0.5 rounded-full text-[10px] font-black bg-amber-500 text-white'
        : 'px-1.5 py-0.5 rounded-full text-[10px] font-black bg-emerald-600 text-white';
    badgeEl.classList.remove('hidden');
  }

  if (alertEl) {
    if (pct >= 90) {
      alertEl.className = 'p-3 rounded-xl text-xs font-semibold border bg-red-500/10 border-red-500/30 text-red-700 dark:text-red-300';
      alertEl.textContent = `🚨 Atenção! Você já usou ${pct.toFixed(1)}% do limite grátis de 5 GB. Exclua vídeos antigos ou arquivos órfãos abaixo para evitar cobranças.`;
      alertEl.classList.remove('hidden');
    } else if (pct >= 70) {
      alertEl.className = 'p-3 rounded-xl text-xs font-semibold border bg-amber-500/10 border-amber-500/30 text-amber-800 dark:text-amber-200';
      alertEl.textContent = `⚠️ Você já usou ${pct.toFixed(1)}% do limite grátis de 5 GB. Fique de olho nos vídeos maiores abaixo.`;
      alertEl.classList.remove('hidden');
    } else {
      alertEl.classList.add('hidden');
    }
  }

  if (cleanBtn) {
    cleanBtn.classList.toggle('hidden', rep.orphanCount <= 0);
    if (rep.orphanCount > 0) {
      cleanBtn.textContent = `🧹 Limpar ${rep.orphanCount} Órfão(s) (${formatBytesBr(rep.orphanBytes)})`;
    }
  }

  if (!listEl) return;
  if (!rep.files || rep.files.length === 0) {
    listEl.innerHTML = '<div class="text-xs text-[var(--muted-foreground)] py-6 text-center">Nenhum arquivo no Firebase Storage ainda. Você tem 5,00 GB livres! 🎉</div>';
    return;
  }

  listEl.innerHTML = rep.files.map((f) => {
    const safePath = f.path.replace(/'/g, "\\'");
    const safeProdId = String(f.prodId || '').replace(/'/g, "\\'");
    const icon = f.type === 'video' ? '🎬' : '📷';
    const orphanPill = f.isOrphan
      ? '<span class="px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300">Órfão</span>'
      : '';
    return `
      <div class="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[var(--background)] border border-[var(--border)] text-xs">
        <div class="flex items-center gap-2.5 min-w-0">
          <span class="text-base shrink-0">${icon}</span>
          <div class="min-w-0">
            <div class="font-bold text-[var(--foreground)] truncate flex items-center gap-1.5">
              <span>${escapeHtml(f.prodName)}</span>
              ${orphanPill}
            </div>
            <div class="text-[11px] text-[var(--muted-foreground)] truncate">${escapeHtml(f.name)}</div>
          </div>
        </div>
        <div class="flex items-center gap-2.5 shrink-0">
          <span class="font-extrabold tabular-nums text-[var(--foreground)]">${formatBytesBr(f.size)}</span>
          <button type="button" onclick="deleteStorageFileUI('${safePath}', '${safeProdId}')" class="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-red-600/10 text-red-600 hover:bg-red-600 hover:text-white transition cursor-pointer">🗑️ Excluir</button>
        </div>
      </div>
    `;
  }).join('');
}

async function deleteStorageFileUI(path, prodId) {
  if (!path || !window._deleteProductMediaFromStorage) return;
  if (!confirm('Excluir este arquivo do Firebase Storage para liberar espaço?')) return;
  const res = await window._deleteProductMediaFromStorage(path);
  if (!res || !res.ok) {
    toast('Erro ao excluir arquivo do Storage.');
    return;
  }
  // Remove também referência do produto no catálogo, se ainda existir
  const prod = state.catalog.find((p) => String(p.id) === String(prodId));
  if (prod) {
    let changed = false;
    if (Array.isArray(prod.gallery)) {
      const before = prod.gallery.length;
      prod.gallery = prod.gallery.filter((g) => g && g.path !== path);
      if (prod.gallery.length !== before) changed = true;
    }
    if (prod.video && prod.video.path === path) {
      delete prod.video;
      changed = true;
    }
    if (changed) {
      persist();
      renderAll();
      if (window._saveVitrineToCloud && window._buildVitrinePayload) {
        window._saveVitrineToCloud(window._buildVitrinePayload(false));
      }
    }
  }
  toast('Arquivo excluído e espaço liberado!');
  refreshStorageUsageUI();
}

async function cleanupOrphanStorageUI() {
  if (!lastStorageReport || !Array.isArray(lastStorageReport.files)) return;
  const orphans = lastStorageReport.files.filter((f) => f.isOrphan).map((f) => f.path);
  if (orphans.length === 0) {
    toast('Nenhum arquivo órfão encontrado.');
    return;
  }
  if (!confirm(`Excluir ${orphans.length} arquivo(s) órfão(s) que não pertencem mais a nenhum produto do catálogo?`)) return;
  const res = await window._cleanupOrphanStorageFiles(orphans);
  toast(`🧹 ${res.deleted} arquivo(s) órfão(s) removido(s)!`);
  refreshStorageUsageUI();
}

function renderConfigView() {
  document.getElementById('filamentsHeaderTitle').textContent = `Estoque de Filamentos (${state.filaments.length} ${state.filaments.length === 1 ? 'Rolo' : 'Rolos'})`;

  document.getElementById('filamentsGrid').innerHTML = state.filaments.length === 0
    ? `<div class="md:col-span-2 xl:col-span-3 p-6 rounded-2xl border border-dashed border-[var(--border)] bg-[var(--background)] text-center space-y-2">
         <div class="text-sm font-bold">Seu estoque de filamentos está vazio</div>
         <p class="text-xs text-[var(--muted-foreground)]">Clique em <strong>📄 Importar Nota / Cupom</strong> ou <strong>+ Adicionar Rolo</strong> acima para cadastrar seus rolos reais.</p>
       </div>`
    : state.filaments.map((f) => {
    const ratio = Math.max(0, Math.min(100, (f.leftGrams / Math.max(1, f.totalGrams || 1000)) * 100));
    const low = f.leftGrams < 200;
    return `
      <div class="p-4 rounded-2xl border border-[var(--border)] bg-[var(--background)] space-y-3 min-w-0 overflow-hidden">
        <div class="flex items-start justify-between gap-2">
          <div class="flex items-center gap-2.5 min-w-0">
            <span class="w-4 h-4 rounded-full border border-[var(--border)] shrink-0" style="background:${f.color}"></span>
            <div class="min-w-0">
              <div class="text-xs font-bold truncate" title="${escapeHtml(f.name)}">${escapeHtml(f.name)}</div>
              <div class="text-[11px] text-[var(--muted-foreground)]">${f.type} • ${f.watts}W</div>
            </div>
          </div>
          <button onclick="deleteFilament('${f.id}')" title="Remover rolo" class="text-xs text-[var(--error)] hover:opacity-80 cursor-pointer shrink-0 px-1">✕</button>
        </div>
        <div class="space-y-1">
          <div class="flex justify-between text-xs tabular-nums">
            <span class="text-[var(--muted-foreground)]">Restante</span>
            <span class="font-bold ${low ? 'text-[var(--error)]' : ''}">${Math.round(f.leftGrams).toLocaleString('pt-BR')} g</span>
          </div>
          <div class="w-full h-2.5 rounded-full bg-[var(--secondary)] overflow-hidden">
            <div class="h-full rounded-full" style="width:${ratio}%; background-color:${low ? 'var(--error)' : 'var(--primary)'};"></div>
          </div>
        </div>
        <div class="flex items-center justify-between gap-2 pt-1 min-w-0">
          <label class="text-[11px] font-semibold text-[var(--muted-foreground)] shrink-0">Preço / kg (R$)</label>
          <input type="number" step="0.10" value="${f.priceKg.toFixed(2)}" onchange="updateFilPrice('${f.id}', this.value)" class="w-24 max-w-full min-w-0 px-2.5 py-1.5 rounded-lg text-xs font-bold text-right bg-[var(--card)] border border-[var(--border)] tabular-nums" />
        </div>
        <div class="grid grid-cols-3 gap-1.5 pt-1">
          <button onclick="printFilamentTag('${f.id}')" title="Imprimir etiqueta do rolo 80mm (Epson TM-T20)" class="py-1.5 px-2 rounded-lg text-[11px] font-bold bg-[var(--card)] border border-[var(--border)] hover:border-[var(--primary)] cursor-pointer text-center whitespace-nowrap">🖨️ Etiqueta</button>
          <button onclick="openConsumeModal('${f.id}')" class="py-1.5 px-2 rounded-lg text-[11px] font-bold bg-[var(--warning)]/15 text-[var(--warning)] hover:opacity-90 cursor-pointer text-center whitespace-nowrap">- Perda</button>
          <button onclick="restockFil('${f.id}')" class="py-1.5 px-2 rounded-lg text-[11px] font-bold bg-[var(--secondary)] text-[var(--primary)] hover:opacity-90 cursor-pointer text-center whitespace-nowrap">+1 kg</button>
        </div>
      </div>
    `;
  }).join('');

  // Recent Consumption / Loss Log
  const logBox = document.getElementById('consumptionLogBox');
  const logList = document.getElementById('consumptionLogList');
  if (state.consumptionLog.length > 0) {
    logBox.classList.remove('hidden');
    logList.innerHTML = state.consumptionLog.slice(0, 5).map((item) => `
      <div class="flex items-center justify-between gap-2 text-[11px] text-[var(--muted-foreground)]">
        <span class="truncate">${escapeHtml(item.date)} • <strong>${escapeHtml(item.filName)}</strong> — ${escapeHtml(item.reason)}</span>
        <span class="font-bold text-[var(--warning)] tabular-nums shrink-0">-${Math.round(item.grams)} g</span>
      </div>
    `).join('');
  } else {
    logBox.classList.add('hidden');
  }

  // Expenses Table
  const totalExp = state.expenses.reduce((s, e) => s + (Number(e.amount) || 0), 0);
  document.getElementById('totalExpensesBadge').textContent = `Total: ${brl(totalExp)}`;
  const expBody = document.getElementById('expensesBody');
  if (state.expenses.length === 0) {
    expBody.innerHTML = `<tr><td colspan="5" class="py-5 text-center text-[var(--muted-foreground)]">Nenhuma despesa registrada. Clique em <strong>+ Lançar Despesa</strong> ao comprar filamentos ou embalagens.</td></tr>`;
  } else {
    expBody.innerHTML = state.expenses.map((e) => `
      <tr>
        <td class="py-2 pr-2 text-[var(--muted-foreground)] whitespace-nowrap">${escapeHtml(e.date)}</td>
        <td class="py-2 px-2 whitespace-nowrap"><span class="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[var(--secondary)] text-[var(--primary)]">${escapeHtml(e.category)}</span></td>
        <td class="py-2 px-2 font-medium">${escapeHtml(e.desc)}</td>
        <td class="py-2 px-2 text-right font-bold text-[var(--error)] whitespace-nowrap">-${brl(e.amount)}</td>
        <td class="py-2 pl-2 text-right whitespace-nowrap"><button onclick="deleteExpense('${e.id}')" class="text-[var(--error)] hover:underline cursor-pointer">Excluir</button></td>
      </tr>
    `).join('');
  }

  // Config inputs
  document.getElementById('cfgPrinterVal').value = state.config.printerVal;
  document.getElementById('cfgPrinterLife').value = state.config.printerLife;
  document.getElementById('cfgKwhQty').value = state.config.kwhQty;
  document.getElementById('cfgKwhTotal').value = state.config.kwhTotal;
  document.getElementById('cfgMaint').value = state.config.maintPerHour;
  document.getElementById('cfgLaborRate').value = state.config.laborRate;
  document.getElementById('cfgFailRate').value = state.config.failRate;
  document.getElementById('cfgTaxRate').value = state.config.taxRate;
  document.getElementById('cfgMonthlyGoal').value = state.config.monthlyGoal;
  document.getElementById('cfgMlFreeShipCost').value = state.config.mlFreeShipCost;
  document.getElementById('cfgWhatsapp').value = state.config.whatsapp || '';
  document.getElementById('cfgInstagram').value = state.config.instagram || DEFAULT_INSTAGRAM_HANDLE;
  const googleRevEl = document.getElementById('cfgGoogleReviewUrl');
  if (googleRevEl) googleRevEl.value = state.config.googleReviewUrl || DEFAULT_GOOGLE_REVIEW_URL;
  const pmCfg = state.config.paymentMethods || { pix: true, card: false, cash: false };
  if (document.getElementById('cfgPayPix')) document.getElementById('cfgPayPix').checked = pmCfg.pix !== false;
  if (document.getElementById('cfgPayCard')) document.getElementById('cfgPayCard').checked = Boolean(pmCfg.card);
  if (document.getElementById('cfgPayCash')) document.getElementById('cfgPayCash').checked = Boolean(pmCfg.cash);
  if (document.getElementById('cfgPixKey')) document.getElementById('cfgPixKey').value = state.config.pixKey || 'contato@3demix.com.br';
  if (document.getElementById('cfgPixName')) document.getElementById('cfgPixName').value = state.config.pixName || '3DEMIX Impressão 3D';
  if (document.getElementById('cfgPixCity')) document.getElementById('cfgPixCity').value = state.config.pixCity || 'Belo Horizonte';
  const pixWarnEl = document.getElementById('cfgPixKeyWarn');
  if (pixWarnEl) pixWarnEl.classList.toggle('hidden', pmCfg.pix === false || Boolean((state.config.pixKey || 'contato@3demix.com.br').trim()));
  if (document.getElementById('cfgOriginCep')) document.getElementById('cfgOriginCep').value = state.config.originCep || '31525-020';
  if (document.getElementById('cfgPackWeightGrams')) document.getElementById('cfgPackWeightGrams').value = state.config.packWeightGrams ?? 100;
  if (document.getElementById('cfgBoxHeight')) document.getElementById('cfgBoxHeight').value = state.config.boxHeight || 8;
  if (document.getElementById('cfgBoxWidth')) document.getElementById('cfgBoxWidth').value = state.config.boxWidth || 12;
  if (document.getElementById('cfgBoxLength')) document.getElementById('cfgBoxLength').value = state.config.boxLength || 17;
  if (document.getElementById('cfgFreeShipMin')) document.getElementById('cfgFreeShipMin').value = state.config.freeShipMin || 0;
  document.getElementById('cfgBaseHours').value = state.config.basePrinterHours || 0;
  const energyMarginEl = document.getElementById('cfgEnergyMarginPct');
  const energyMarginVal = state.config.energyMarginPct !== undefined && state.config.energyMarginPct !== null
    ? Math.max(0, Number(state.config.energyMarginPct) || 0)
    : 30;
  if (energyMarginEl) energyMarginEl.value = energyMarginVal;
  document.getElementById('cfgThermalWidth').value = String(state.config.thermalRollWidth || 80);
  if (document.getElementById('cfgLocalProjectsDir')) {
    document.getElementById('cfgLocalProjectsDir').value = getLocalProjectsBaseDir();
  }

  const kwhBase = getKwhRate();
  const kwhEfetivo = kwhBase * (1 + energyMarginVal / 100);
  document.getElementById('cfgKwhCalc').textContent = energyMarginVal > 0
    ? `${brl(kwhBase)} (+${energyMarginVal}% = ${brl(kwhEfetivo)}/kWh)`
    : brl(kwhBase);
  document.getElementById('cfgDepCalc').textContent = brl(getDepRate()) + '/h';

  document.getElementById('channelsConfigList').innerHTML = state.config.channels.map((ch, idx) => `
    <div class="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center text-xs p-2.5 rounded-xl bg-[var(--background)] border border-[var(--border)]">
      <div class="sm:col-span-6 font-bold truncate">${escapeHtml(ch.name)}</div>
      <div class="grid grid-cols-2 sm:col-span-6 gap-2">
        <div class="flex items-center gap-1.5 min-w-0">
          <input type="number" step="0.1" value="${ch.comm}" onchange="updateChannel(${idx}, 'comm', this.value)" class="w-full min-w-0 px-2.5 py-1.5 rounded-lg bg-[var(--card)] border border-[var(--border)] tabular-nums text-right" />
          <span class="text-[var(--muted-foreground)] shrink-0">%</span>
        </div>
        <div class="flex items-center gap-1.5 min-w-0">
          <span class="text-[var(--muted-foreground)] shrink-0">R$</span>
          <input type="number" step="0.50" value="${ch.fixed.toFixed(2)}" onchange="updateChannel(${idx}, 'fixed', this.value)" class="w-full min-w-0 px-2.5 py-1.5 rounded-lg bg-[var(--card)] border border-[var(--border)] tabular-nums text-right" />
        </div>
      </div>
    </div>
  `).join('');
}

function saveConfig() {
  if (window.requireAdmin && !window.requireAdmin('alterar configurações da loja')) {
    renderConfigView();
    return;
  }
  state.config.printerVal = parseFloat(document.getElementById('cfgPrinterVal').value) || 3277.49;
  state.config.printerLife = parseFloat(document.getElementById('cfgPrinterLife').value) || 3000;
  state.config.kwhQty = parseFloat(document.getElementById('cfgKwhQty').value) || 242;
  state.config.kwhTotal = parseFloat(document.getElementById('cfgKwhTotal').value) || 285.53;
  const energyMarginEl = document.getElementById('cfgEnergyMarginPct');
  if (energyMarginEl) {
    const parsedMargin = parseFloat(energyMarginEl.value);
    state.config.energyMarginPct = Number.isFinite(parsedMargin) && parsedMargin >= 0 ? Math.min(200, parsedMargin) : 30;
  }
  state.config.maintPerHour = parseFloat(document.getElementById('cfgMaint').value) || 0.25;
  state.config.laborRate = parseFloat(document.getElementById('cfgLaborRate').value) || 25;
  state.config.failRate = parseFloat(document.getElementById('cfgFailRate').value) || 10;
  state.config.taxRate = parseFloat(document.getElementById('cfgTaxRate').value) || 0;
  state.config.monthlyGoal = parseFloat(document.getElementById('cfgMonthlyGoal').value) || 1500;
  state.config.mlFreeShipCost = parseFloat(document.getElementById('cfgMlFreeShipCost').value) || 19.90;
  state.config.whatsapp = document.getElementById('cfgWhatsapp').value.trim();
  state.config.instagram = document.getElementById('cfgInstagram').value.trim() || DEFAULT_INSTAGRAM_HANDLE;
  const googleRevEl = document.getElementById('cfgGoogleReviewUrl');
  if (googleRevEl) state.config.googleReviewUrl = googleRevEl.value.trim() || DEFAULT_GOOGLE_REVIEW_URL;
  const payPixEl = document.getElementById('cfgPayPix');
  const payCardEl = document.getElementById('cfgPayCard');
  const payCashEl = document.getElementById('cfgPayCash');
  if (payPixEl || payCardEl || payCashEl) {
    const pixOn = payPixEl ? Boolean(payPixEl.checked) : true;
    const cardOn = payCardEl ? Boolean(payCardEl.checked) : false;
    const cashOn = payCashEl ? Boolean(payCashEl.checked) : false;
    state.config.paymentMethods = {
      pix: pixOn || (!cardOn && !cashOn), // Garante pelo menos PIX ativo
      card: cardOn,
      cash: cashOn,
    };
  }
  if (document.getElementById('cfgPixKey')) state.config.pixKey = document.getElementById('cfgPixKey').value.trim();
  if (document.getElementById('cfgPixName')) state.config.pixName = document.getElementById('cfgPixName').value.trim() || '3DEMIX Impressão 3D';
  if (document.getElementById('cfgPixCity')) state.config.pixCity = document.getElementById('cfgPixCity').value.trim() || 'Belo Horizonte';
  if (document.getElementById('cfgOriginCep')) state.config.originCep = document.getElementById('cfgOriginCep').value.trim() || '31525-020';
  if (document.getElementById('cfgPackWeightGrams')) state.config.packWeightGrams = Math.max(0, parseInt(document.getElementById('cfgPackWeightGrams').value, 10) || 0);
  if (document.getElementById('cfgBoxHeight')) state.config.boxHeight = Math.max(2, parseInt(document.getElementById('cfgBoxHeight').value, 10) || 8);
  if (document.getElementById('cfgBoxWidth')) state.config.boxWidth = Math.max(11, parseInt(document.getElementById('cfgBoxWidth').value, 10) || 12);
  if (document.getElementById('cfgBoxLength')) state.config.boxLength = Math.max(16, parseInt(document.getElementById('cfgBoxLength').value, 10) || 17);
  if (document.getElementById('cfgFreeShipMin')) state.config.freeShipMin = Math.max(0, parseFloat(document.getElementById('cfgFreeShipMin').value) || 0);
  state.config.basePrinterHours = parseFloat(document.getElementById('cfgBaseHours').value) || 0;
  state.config.thermalRollWidth = parseInt(document.getElementById('cfgThermalWidth').value, 10) || 80;
  if (document.getElementById('cfgLocalProjectsDir')) {
    state.config.localProjectsDir = document.getElementById('cfgLocalProjectsDir').value.trim() || DEFAULT_LOCAL_PROJECTS_DIR;
  }
  if (window.logAudit) window.logAudit('update', 'Configurações', 'Atualizou configurações gerais da loja, A1 e energia');
  persist();
  renderAll();
  if (window._isSignedIn && window._saveVitrineToCloud && window._buildVitrinePayload) {
    window._saveVitrineToCloud(window._buildVitrinePayload(false));
  }
  toast('Configurações salvas!');
}

window._renderStoreReviewsModeration = function (reviews) {
  const list = Array.isArray(reviews) ? reviews : [];
  const pending = list.filter((r) => !r.approved).length;
  const badge = document.getElementById('reviewsPendingBadge');
  if (badge) {
    badge.textContent = String(pending);
    badge.classList.toggle('hidden', pending === 0);
  }
  const container = document.getElementById('reviewsModerationList');
  if (!container) return;
  if (list.length === 0) {
    container.innerHTML = '<div class="text-xs text-[var(--muted-foreground)] py-6 text-center">Nenhuma avaliação recebida ainda. Quando os clientes avaliarem pedidos entregues na vitrine, elas aparecerão aqui para aprovação.</div>';
    return;
  }
  container.innerHTML = list.map((r) => {
    const stars = '★'.repeat(Math.max(1, Math.min(5, Number(r.rating) || 5))) + '☆'.repeat(5 - Math.max(1, Math.min(5, Number(r.rating) || 5)));
    const statusBadge = r.approved
      ? '<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">✅ Publicada na Vitrine</span>'
      : '<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-500/15 text-amber-700 dark:text-amber-300">⏳ Aguardando aprovação</span>';
    const actionBtn = r.approved
      ? `<button type="button" onclick="approveReviewFromPanel('${escapeHtml(r.id)}', false)" class="px-3 py-1.5 rounded-xl text-xs font-bold bg-[var(--secondary)] text-[var(--foreground)] border border-[var(--border)] hover:border-[var(--primary)] cursor-pointer">Ocultar</button>`
      : `<button type="button" onclick="approveReviewFromPanel('${escapeHtml(r.id)}', true)" class="px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:opacity-90 cursor-pointer">✅ Aprovar na Vitrine</button>`;
    return `
      <div class="p-3.5 rounded-xl bg-[var(--background)] border border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="space-y-1 min-w-0">
          <div class="flex items-center gap-2 flex-wrap">
            <span class="text-sm text-amber-500 tracking-wider">${stars}</span>
            <span class="text-xs font-extrabold">${escapeHtml(r.customerName || 'Cliente')}</span>
            ${r.orderCode ? `<span class="text-[11px] font-mono text-[var(--muted-foreground)]">#${escapeHtml(r.orderCode)}</span>` : ''}
            ${statusBadge}
          </div>
          <p class="text-xs text-[var(--foreground)] leading-relaxed">${escapeHtml(r.comment || '(Sem comentário escrito)')}</p>
        </div>
        <div class="flex items-center gap-2 shrink-0">
          ${actionBtn}
          <button type="button" onclick="deleteReviewFromPanel('${escapeHtml(r.id)}')" class="px-2.5 py-1.5 rounded-xl text-xs font-bold bg-red-500/10 text-[var(--error)] hover:bg-red-500/20 cursor-pointer">Excluir</button>
        </div>
      </div>`;
  }).join('');
};

async function approveReviewFromPanel(reviewId, approved) {
  if (!window._approveStoreReview) return;
  const ok = await window._approveStoreReview(reviewId, approved);
  if (ok) toast(approved ? 'Avaliação aprovada e publicada na vitrine!' : 'Avaliação ocultada da vitrine.');
}

async function deleteReviewFromPanel(reviewId) {
  if (!confirm('Excluir permanentemente esta avaliação?')) return;
  if (!window._deleteStoreReview) return;
  const ok = await window._deleteStoreReview(reviewId);
  if (ok) toast('Avaliação excluída.');
}

function updateChannel(idx, field, val) {
  if (window.requireAdmin && !window.requireAdmin('alterar taxas de venda')) {
    renderConfigView();
    return;
  }
  const ch = state.config.channels[idx];
  const oldVal = ch[field];
  ch[field] = parseFloat(val) || 0;
  if (window.logAudit) window.logAudit('update', 'Configurações', `Alterou taxa "${field}" de ${ch.name}: ${oldVal} → ${ch[field]}`);
  persist();
  renderAll();
  toast('Taxa atualizada!');
}

function updateFilPrice(id, val) {
  const f = getFilament(id);
  const oldPrice = f ? f.priceKg : 0;
  const newPrice = parseFloat(val) || 74.90;
  if (f) f.priceKg = newPrice;
  if (window.logAudit && f) window.logAudit('update', 'Estoque', `Alterou preço/kg de "${f.name}": ${brl(oldPrice)} → ${brl(newPrice)}`);
  persist();
  renderAll();
  toast('Preço do filamento atualizado!');
}

function restockFil(id) {
  const f = getFilament(id);
  if (f) {
    f.leftGrams += 1000;
    f.totalGrams = Math.max(f.totalGrams, f.leftGrams);
    if (window.logAudit) window.logAudit('update', 'Estoque', `Repôs +1 kg em "${f.name}" (restante: ${Math.round(f.leftGrams)}g)`);
  }
  persist();
  renderAll();
  toast('+1 kg adicionado ao estoque!');
}

function openAddFilamentModal() { document.getElementById('filModal').classList.remove('hidden'); }
function closeFilModal() { document.getElementById('filModal').classList.add('hidden'); }

function confirmAddFilament() {
  const name = document.getElementById('nfName').value.trim();
  if (!name) return toast('Informe o nome do filamento.');
  const grams = parseFloat(document.getElementById('nfGrams').value) || 1000;
  const priceKg = parseFloat(document.getElementById('nfPrice').value) || 74.90;
  state.filaments.push({
    id: 'fil_' + Date.now(),
    name,
    type: document.getElementById('nfType').value,
    watts: parseFloat(document.getElementById('nfWatts').value) || 100,
    priceKg,
    totalGrams: grams,
    leftGrams: grams,
    color: document.getElementById('nfColor').value
  });
  document.getElementById('nfName').value = '';
  if (window.logAudit) window.logAudit('create', 'Estoque', `Adicionou rolo "${name}" (${grams}g, ${brl(priceKg)}/kg)`);
  persist();
  closeFilModal();
  renderAll();
  toast('Novo rolo adicionado ao estoque!');
}

function deleteFilament(id) {
  if (window.requireAdmin && !window.requireAdmin('excluir filamentos do estoque')) return;
  const target = state.filaments.find((f) => f.id === id);
  if (!confirm(`Remover "${target ? target.name : 'este rolo'}" do estoque?`)) return;
  state.filaments = state.filaments.filter((f) => f.id !== id);
  if (window.logAudit) window.logAudit('delete', 'Estoque', `Excluiu rolo "${target ? target.name : id}"`);
  persist();
  renderAll();
  toast('Rolo removido do estoque.');
}

function openConsumeModal(filId) {
  activeConsumeFilId = filId;
  const f = getFilament(filId);
  if (!f) return;
  document.getElementById('cmFilName').textContent = `${f.name} (Restam ${Math.round(f.leftGrams)} g)`;
  document.getElementById('cmGrams').value = 35;
  document.getElementById('consumeModal').classList.remove('hidden');
}
function closeConsumeModal() { document.getElementById('consumeModal').classList.add('hidden'); }

function confirmConsumeFil() {
  const f = getFilament(activeConsumeFilId);
  if (!f) return;
  const grams = Math.max(1, parseFloat(document.getElementById('cmGrams').value) || 0);
  const reason = document.getElementById('cmReason').value;
  f.leftGrams = Math.max(0, f.leftGrams - grams);
  state.consumptionLog.unshift({
    id: 'cl_' + Date.now(),
    date: new Date().toLocaleDateString('pt-BR'),
    filId: f.id,
    filName: f.name,
    grams,
    reason
  });
  if (state.consumptionLog.length > 30) state.consumptionLog.length = 30;
  if (window.logAudit) window.logAudit('update', 'Estoque', `Baixa de ${grams}g em "${f.name}" (${reason})`);
  persist();
  closeConsumeModal();
  renderAll();
  toast(`Baixa de ${grams}g registrada (${reason}).`);
}

function openExpenseModal() {
  document.getElementById('eDesc').value = '';
  document.getElementById('eAmount').value = '';
  document.getElementById('eDate').value = formatLocalDateISO(new Date());
  document.getElementById('expenseModal').classList.remove('hidden');
}
function closeExpenseModal() { document.getElementById('expenseModal').classList.add('hidden'); }

function confirmAddExpense() {
  const desc = document.getElementById('eDesc').value.trim();
  const amount = parseFloat(document.getElementById('eAmount').value) || 0;
  const category = document.getElementById('eCategory').value;
  const rawDate = document.getElementById('eDate').value;
  if (!desc || amount <= 0) return toast('Informe a descrição e um valor maior que zero.');
  const dateBr = rawDate ? rawDate.split('-').reverse().join('/') : new Date().toLocaleDateString('pt-BR');
  state.expenses.unshift({
    id: 'exp_' + Date.now(),
    ts: rawDate ? new Date(rawDate + 'T12:00:00').getTime() : Date.now(),
    date: dateBr,
    category,
    desc,
    amount
  });
  if (window.logAudit) window.logAudit('create', 'Despesas', `Lançou despesa "${desc}" (${category}) — ${brl(amount)}`);
  persist();
  closeExpenseModal();
  renderAll();
  toast('Despesa registrada no fluxo de caixa!');
}

function deleteExpense(id) {
  if (window.requireAdmin && !window.requireAdmin('excluir despesas')) return;
  const target = state.expenses.find((e) => e.id === id);
  state.expenses = state.expenses.filter((e) => e.id !== id);
  if (window.logAudit && target) window.logAudit('delete', 'Despesas', `Excluiu despesa "${target.desc}" (${brl(target.amount)})`);
  persist();
  renderAll();
  toast('Despesa removida.');
}

// =========================================================================
// BACKUP & RESTORE
// =========================================================================
function exportBackup() {
  const payload = { ...state, _customImages: customImages };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `3demix-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
  toast('Backup JSON baixado!');
}

function importBackup(ev) {
  const file = ev.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(reader.result);
      if (parsed._customImages) {
        customImages = { ...customImages, ...parsed._customImages };
        saveCustomImages();
      }
      state = normalizeState(parsed);
      persist();
      renderAll();
      toast('Backup restaurado com sucesso!');
    } catch {
      toast('Arquivo JSON inválido.');
    }
  };
  reader.readAsText(file);
}

function resetAllData() {
  if (!confirm('Restaurar todos os dados para o padrão inicial da 3DEMIX?')) return;
  state = structuredClone(DEFAULT_STATE);
  persist();
  renderAll();
  toast('Dados restaurados para o padrão.');
}

// =========================================================================
// BAMBU LAB A1 COMBO — MONITOR AO VIVO (LOCAL WINDOWS + NUVEM CELULAR)
// =========================================================================
const BAMBU_BRIDGE_URL_KEY = '3demix_bambu_bridge_url';
const BAMBU_DEFAULT_URL = 'http://127.0.0.1:3847/status';

let bambuLiveState = null;
let bambuLiveSource = 'none'; // 'local' | 'cloud' | 'none'
let bambuLastCloudPushTs = 0;
let bambuLastCloudPushKey = '';
let bambuPollTimer = null;

function getBambuBridgeUrl() {
  try {
    return localStorage.getItem(BAMBU_BRIDGE_URL_KEY) || BAMBU_DEFAULT_URL;
  } catch {
    return BAMBU_DEFAULT_URL;
  }
}

function saveBambuBridgeUrl() {
  const input = document.getElementById('bambuBridgeUrlInput');
  if (!input) return;
  const val = input.value.trim() || BAMBU_DEFAULT_URL;
  try { localStorage.setItem(BAMBU_BRIDGE_URL_KEY, val); } catch { /* ignore */ }
  toast('Endereço da ponte atualizado!');
}

function openBambuModal() {
  const input = document.getElementById('bambuBridgeUrlInput');
  if (input) input.value = getBambuBridgeUrl();
  const fb = document.getElementById('bambuTestFeedback');
  if (fb) fb.textContent = 'Enquanto o painel estiver aberto no PC, ele espelha o status para o seu celular via nuvem automaticamente.';
  document.getElementById('bambuModal').classList.remove('hidden');
}

function closeBambuModal() {
  const modal = document.getElementById('bambuModal');
  if (modal) modal.classList.add('hidden');
}

function formatRemainingMins(mins) {
  const m = Math.max(0, Math.round(Number(mins) || 0));
  if (m === 0) return '—';
  const h = Math.floor(m / 60);
  const rem = m % 60;
  return h > 0 ? `${h}h ${String(rem).padStart(2, '0')}min` : `${rem} min`;
}

function getBambuStateBadge(gcodeState) {
  switch (gcodeState) {
    case 'RUNNING': return { label: 'Imprimindo', cls: 'bg-[#0A3FD6]/15 text-[#0A3FD6] dark:bg-[#00E5FF]/15 dark:text-[#00E5FF]' };
    case 'PREPARE': return { label: 'Preparando / Aquecendo', cls: 'bg-amber-500/15 text-amber-700 dark:text-amber-300' };
    case 'PAUSE': return { label: 'Pausada', cls: 'bg-amber-500/20 text-amber-700 dark:text-amber-300' };
    case 'FINISH': return { label: 'Concluída', cls: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' };
    case 'FAILED': return { label: 'Falha / Cancelada', cls: 'bg-red-500/15 text-red-700 dark:text-red-300' };
    default: return { label: 'Em espera (Pronta)', cls: 'bg-[var(--secondary)] text-[var(--muted-foreground)]' };
  }
}

function handleBambuFinishedJob(data) {
  const job = data && data.lastFinishedJob;
  if (!job || !job.id) return;
  if (!Array.isArray(state.printerSeenJobs)) state.printerSeenJobs = [];
  if (state.printerSeenJobs.includes(job.id)) return;

  state.printerSeenJobs.push(job.id);
  if (state.printerSeenJobs.length > 50) state.printerSeenJobs = state.printerSeenJobs.slice(-50);
  const addedHours = Math.round(((Number(job.durationMin) || 0) / 60) * 100) / 100;
  if (addedHours > 0) {
    state.printerAutoHours = Math.round(((Number(state.printerAutoHours) || 0) + addedHours) * 100) / 100;
  }
  persist();
  renderDashboard();
  toast(`🎉 Impressão concluída na A1: ${job.name} (+${job.durationMin} min no horímetro)!`);
}

function renderBambuLiveCard() {
  const box = document.getElementById('bambuLiveCard');
  if (!box) return;

  const data = bambuLiveState;
  const ageSec = data && data.lastUpdateTs ? Math.max(0, Math.round((Date.now() - data.lastUpdateTs) / 1000)) : Infinity;
  const isFresh = Boolean(data && (bambuLiveSource === 'local' || ageSec < 180));

  if (!data || !isFresh) {
    box.innerHTML = `
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="flex items-center gap-3 min-w-0">
          <div class="w-10 h-10 rounded-xl bg-[var(--secondary)] text-[var(--primary)] flex items-center justify-center shrink-0">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>
          </div>
          <div class="min-w-0">
            <div class="flex items-center gap-2 flex-wrap">
              <h2 class="text-sm font-bold">Bambu Lab A1 Combo</h2>
              <span class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[var(--secondary)] text-[var(--muted-foreground)]">Offline / Ponte fechada</span>
            </div>
            <p class="text-xs text-[var(--muted-foreground)]">Conecte sua A1 no Windows para ver progresso ao vivo, temperaturas, AMS Lite e horímetro automático.</p>
          </div>
        </div>
        <button onclick="openBambuModal()" class="px-3.5 py-2 rounded-xl text-xs font-bold bg-[var(--primary)] text-[var(--primary-foreground)] hover:opacity-90 transition cursor-pointer shrink-0">
          🔌 Conectar A1 (Windows)
        </button>
      </div>`;
    return;
  }

  const badge = getBambuStateBadge(data.gcodeState);
  const sourceLabel = bambuLiveSource === 'local'
    ? (data.demo ? 'Simulador Local' : 'Ao Vivo • PC Local')
    : (ageSec < 60 ? 'Ao Vivo • Nuvem' : `Nuvem • há ${Math.round(ageSec / 60)} min`);
  const pct = Math.max(0, Math.min(100, Number(data.percent) || 0));
  const jobTitle = data.subtaskName || data.gcodeFile || (data.gcodeState === 'IDLE' ? 'Nenhuma peça imprimindo agora' : 'Impressão em andamento');
  const layersText = data.totalLayers > 0 ? `Camada ${data.layerNum || 0} / ${data.totalLayers}` : 'Camada —';
  const remText = data.gcodeState === 'RUNNING' || data.gcodeState === 'PAUSE' || data.gcodeState === 'PREPARE'
    ? `${formatRemainingMins(data.remainingMin)} restantes`
    : (data.gcodeState === 'FINISH' ? 'Finalizada!' : 'Aguardando arquivo');

  const hasAlert = data.gcodeState === 'PAUSE' || data.gcodeState === 'FAILED' || (data.printError && data.printError !== 0) || (data.hmsCount && data.hmsCount > 0);
  const alertHtml = hasAlert ? `
    <div class="p-2.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-xs text-amber-800 dark:text-amber-200 font-semibold">
      ⚠️ Atenção na Bambu Lab A1: ${data.gcodeState === 'PAUSE' ? 'Impressão pausada — verifique filamento ou AMS Lite.' : 'Verifique alertas na tela da impressora ou no Bambu Handy.'}
    </div>` : '';

  const trays = Array.isArray(data.amsTrays) ? data.amsTrays : [];
  const amsHtml = trays.length > 0 ? `
    <div class="pt-2 border-t border-[var(--border)]">
      <div class="text-[11px] font-bold text-[var(--muted-foreground)] mb-2">AMS Lite — Carretéis Carregados</div>
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
        ${trays.map((t) => `
          <div class="p-2 rounded-xl border ${t.active ? 'border-[var(--primary)] bg-[var(--secondary)] ring-1 ring-[var(--primary)]' : 'border-[var(--border)] bg-[var(--background)]'} flex items-center gap-2 min-w-0">
            <span class="w-4 h-4 rounded-full border border-black/20 shrink-0" style="background:${escapeHtml(t.color || '#94A3B8')}"></span>
            <div class="min-w-0 flex-1">
              <div class="text-[11px] font-bold truncate">Slot ${t.slot} • ${escapeHtml(t.type || 'Vazio')}</div>
              <div class="text-[10px] text-[var(--muted-foreground)] truncate">${t.active ? '● Em uso' : (t.remain !== null && t.remain !== undefined ? `${t.remain}% restante` : escapeHtml(t.name || ''))}</div>
            </div>
          </div>
        `).join('')}
      </div>
    </div>` : '';

  box.innerHTML = `
    <div class="space-y-3">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div class="flex items-center gap-2.5 flex-wrap">
          <span class="w-2.5 h-2.5 rounded-full ${data.connected ? 'bg-[var(--success)] animate-pulse' : 'bg-[var(--warning)]'} shrink-0"></span>
          <h2 class="text-sm font-extrabold">${escapeHtml(data.printerName || 'Bambu Lab A1 Combo')}</h2>
          <span class="text-[11px] font-bold px-2.5 py-0.5 rounded-full ${badge.cls}">${badge.label}</span>
          <span class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[var(--secondary)] text-[var(--muted-foreground)]">${sourceLabel}</span>
        </div>
        <div class="flex items-center gap-2 shrink-0">
          <button onclick="openBambuModal()" class="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-[var(--secondary)] hover:opacity-90 transition cursor-pointer">⚙️ Configurar</button>
        </div>
      </div>

      ${alertHtml}

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
        <div class="lg:col-span-7 space-y-1.5">
          <div class="flex items-center justify-between gap-2 text-xs">
            <span class="font-bold truncate" title="${escapeHtml(jobTitle)}">${escapeHtml(jobTitle)}</span>
            <span class="font-extrabold text-[var(--primary)] tabular-nums shrink-0">${pct}%</span>
          </div>
          <div class="w-full h-3 rounded-full bg-[var(--secondary)] overflow-hidden">
            <div class="h-full rounded-full brand-bar transition-all duration-500" style="width: ${pct}%"></div>
          </div>
          <div class="flex items-center justify-between text-[11px] text-[var(--muted-foreground)] tabular-nums">
            <span>${layersText}</span>
            <span>⏱️ ${remText}</span>
          </div>
        </div>

        <div class="lg:col-span-5 grid grid-cols-3 gap-2 text-center">
          <div class="p-2 rounded-xl bg-[var(--secondary)]">
            <div class="text-[10px] text-[var(--muted-foreground)]">Bico</div>
            <div class="text-xs font-extrabold tabular-nums">${Math.round(data.nozzleTemp || 0)}°C</div>
            <div class="text-[10px] text-[var(--muted-foreground)] tabular-nums">alvo ${data.nozzleTarget || 0}°C</div>
          </div>
          <div class="p-2 rounded-xl bg-[var(--secondary)]">
            <div class="text-[10px] text-[var(--muted-foreground)]">Mesa</div>
            <div class="text-xs font-extrabold tabular-nums">${Math.round(data.bedTemp || 0)}°C</div>
            <div class="text-[10px] text-[var(--muted-foreground)] tabular-nums">alvo ${data.bedTarget || 0}°C</div>
          </div>
          <div class="p-2 rounded-xl bg-[var(--secondary)]">
            <div class="text-[10px] text-[var(--muted-foreground)]">Velocidade</div>
            <div class="text-xs font-extrabold truncate">${escapeHtml((data.speedLabel || 'Padrão').split(' ')[0])}</div>
            <div class="text-[10px] text-[var(--muted-foreground)]">${data.connected ? 'Wi-Fi OK' : 'Reconectando'}</div>
          </div>
        </div>
      </div>

      ${amsHtml}
    </div>`;
}

async function pollLocalBambuBridge() {
  const url = getBambuBridgeUrl();
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 1600);
  try {
    const res = await fetch(url, { signal: controller.signal, cache: 'no-store' });
    clearTimeout(timeoutId);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    bambuLiveState = data;
    bambuLiveSource = 'local';
    handleBambuFinishedJob(data);
    renderBambuLiveCard();

    // Espelha no Firestore a cada 12s (ou imediatamente se mudar o estado/progresso) para o celular ver
    const pushKey = `${data.gcodeState}|${data.percent}|${data.connected}`;
    const now = Date.now();
    if (window._savePrinterLiveToCloud && (now - bambuLastCloudPushTs > 12000 || pushKey !== bambuLastCloudPushKey)) {
      bambuLastCloudPushTs = now;
      bambuLastCloudPushKey = pushKey;
      window._savePrinterLiveToCloud(data);
    }
    return { ok: true, data };
  } catch (err) {
    clearTimeout(timeoutId);
    if (bambuLiveSource === 'local') {
      bambuLiveSource = 'none';
      renderBambuLiveCard();
    }
    return { ok: false, error: err && err.message ? err.message : 'Sem resposta' };
  }
}

async function testBambuBridgeNow() {
  saveBambuBridgeUrl();
  const fb = document.getElementById('bambuTestFeedback');
  if (fb) fb.textContent = 'Testando conexão com a ponte local...';
  const res = await pollLocalBambuBridge();
  if (res.ok) {
    const statusTxt = res.data.connected ? 'Conectado à Bambu Lab A1!' : 'Ponte encontrada, aguardando a A1 responder no Wi-Fi...';
    if (fb) fb.textContent = '✅ ' + statusTxt;
    toast('✅ ' + statusTxt);
  } else {
    if (fb) fb.textContent = '❌ Ponte não encontrada neste PC. Abra bambu-bridge/INICIAR-PONTE-A1.bat e tente novamente.';
  }
}

window._applyCloudPrinterStatus = function (cloudData) {
  if (!cloudData) return;
  // Se o PC local está conectado diretamente, prioriza o dado local que é mais rápido
  if (bambuLiveSource === 'local') return;
  bambuLiveState = cloudData;
  bambuLiveSource = 'cloud';
  handleBambuFinishedJob(cloudData);
  renderBambuLiveCard();
};

function initBambuMonitor() {
  renderBambuLiveCard();
  pollLocalBambuBridge();
  if (bambuPollTimer) clearInterval(bambuPollTimer);
  bambuPollTimer = setInterval(pollLocalBambuBridge, 4500);
}

window._applyInvoiceImport = function ({ items, supplier, rawDate, totalAmount, logExpense }) {
  let addedGramsTotal = 0;
  let updatedCount = 0;
  let createdCount = 0;

  (items || []).forEach((it, idx) => {
    const grams = Math.max(100, (Number(it.qty) || 1) * (Number(it.gramsPerRoll) || 1000));
    const priceKg = Number(it.priceKg) || 74.90;
    addedGramsTotal += grams;

    const existing = it.targetFilId ? state.filaments.find((f) => f.id === it.targetFilId) : null;
    if (existing) {
      existing.leftGrams = (Number(existing.leftGrams) || 0) + grams;
      existing.totalGrams = Math.max(Number(existing.totalGrams) || 0, existing.leftGrams);
      if (priceKg > 0) existing.priceKg = priceKg;
      updatedCount++;
    } else {
      state.filaments.push({
        id: 'fil_' + Date.now() + '_' + idx,
        name: String(it.name || 'Filamento Novo').trim(),
        type: it.type || 'PLA',
        watts: Number(it.watts) || ((it.type === 'ABS' || it.type === 'ASA') ? 135 : it.type === 'PETG' ? 130 : it.type === 'TPU' ? 105 : 100),
        priceKg,
        totalGrams: grams,
        leftGrams: grams,
        color: it.color || '#1D4ED8'
      });
      createdCount++;
    }
  });

  if (logExpense && totalAmount > 0) {
    const dateBr = rawDate ? rawDate.split('-').reverse().join('/') : new Date().toLocaleDateString('pt-BR');
    const summaryNames = (items || []).map((i) => `${i.qty}x ${i.name}`).join(', ').slice(0, 90);
    state.expenses.unshift({
      id: 'exp_' + Date.now(),
      ts: rawDate ? new Date(rawDate + 'T12:00:00').getTime() : Date.now(),
      date: dateBr,
      category: 'Filamentos',
      desc: `NF/Cupom ${supplier}: ${summaryNames}`,
      amount: Math.round(totalAmount * 100) / 100
    });
  }

  persist();
  renderAll();
  const parts = [];
  if (updatedCount > 0) parts.push(`${updatedCount} rolo(s) reposto(s)`);
  if (createdCount > 0) parts.push(`${createdCount} novo(s)`);
  toast(`✅ Estoque atualizado: +${addedGramsTotal.toLocaleString('pt-BR')} g (${parts.join(' e ')})!`);
};

window._getProductAdInfo = function (prodId) {
  const p = state.catalog.find((x) => x.id === prodId);
  if (!p) return null;
  const c = computeCosts(p);
  const primary = getFilament(getProductFilaments(p)[0].filId);
  const getCh = (id, fallbackIdx) => state.config.channels.find((ch) => ch.id === id) || state.config.channels[fallbackIdx] || state.config.channels[0];
  return {
    id: p.id,
    name: p.name,
    type: primary.type,
    weight: c.totalWeight,
    pixPrice: Math.round(computeChannelPrice(c.total, getCh('pix', 0), p.margin).price * 100) / 100,
    cardPrice: Math.round(computeChannelPrice(c.total, getCh('card', 1), p.margin).price * 100) / 100,
    shopeePrice: Math.round(computeChannelPrice(c.total, getCh('shopee', 2), p.margin).price * 100) / 100,
    mlClassicPrice: Math.round(computeChannelPrice(c.total, getCh('ml_classic', 3), p.margin).price * 100) / 100,
    mlPremiumPrice: Math.round(computeChannelPrice(c.total, getCh('ml_premium', 4), p.margin).price * 100) / 100,
    availableColors: state.filaments.filter((f) => (f.leftGrams || 0) >= 50).map((f) => f.name.replace(/\s*\([^)]*\)/g, '')),
    instagram: 'Instagram em manutenção',
    whatsapp: state.config.whatsapp || '',
    image: getProductImage(p)
  };
};

window._getCalcQuotePdfItem = function () {
  const item = getCalcItem();
  const c = computeCosts(item);
  const pixCh = state.config.channels.find((ch) => ch.id === 'pix') || state.config.channels[0];
  const psych = document.getElementById('cPsychPrice') && document.getElementById('cPsychPrice').checked;
  const price = Math.round(computeChannelPrice(c.total, pixCh, item.margin, { psychPrice: psych }).price * 100) / 100;
  const existingProd = editingProductId ? state.catalog.find((x) => x.id === editingProductId) : null;
  const image = pendingCalcPhotoDataUrl || (existingProd ? getProductImage(existingProd) : '');
  return { name: item.name, qty: 1, unitPrice: price, image };
};

window._savePixKeyConfig = function (pixKey) {
  if (!pixKey || state.config.pixKey === pixKey) return;
  state.config.pixKey = pixKey;
  persist();
};

window._saveCustomerFromQuote = function (name, phone) {
  const cleanName = String(name || '').trim();
  if (!cleanName || cleanName === 'Cliente') return;
  if (!Array.isArray(state.customers)) state.customers = [];
  const cleanPhone = String(phone || '').trim();
  const existing = state.customers.find((c) => c.name.toLowerCase() === cleanName.toLowerCase());
  if (existing) {
    if (cleanPhone && !existing.phone) {
      existing.phone = cleanPhone;
      persist();
      renderCustomersCrm();
    }
  } else {
    state.customers.unshift({
      id: 'cli_' + Date.now(),
      name: cleanName,
      phone: cleanPhone,
      ordersCount: 0,
      lastOrderAt: Date.now()
    });
    persist();
    renderCustomersCrm();
  }
};

// =========================================================================
// KEYBOARD SHORTCUTS & BOOTSTRAP
// =========================================================================
document.addEventListener('click', closeCatalogMenus);

document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape') {
    closeCatalogMenus();
    closeVersionModal();
    closeBambuModal();
    if (window.closeInvoiceImportModal) window.closeInvoiceImportModal();
    if (window.closeAdGeneratorModal) window.closeAdGeneratorModal();
    if (window.closeQuotePdfModal) window.closeQuotePdfModal();
    if (window.closeTeamMemberModal) window.closeTeamMemberModal();
    if (window.closeEditTimeEntryModal) window.closeEditTimeEntryModal();
    if (window.closeOperatorGate) window.closeOperatorGate();
    if (window.closeTaskModal) window.closeTaskModal();
    if (window.exitTasksFullscreen) window.exitTasksFullscreen();
    closeCustomerModal();
    exitProductionFullscreen();
    closeSaleModal();
    closeFilModal();
    closeConsumeModal();
    closeOrderModal();
    closeExpenseModal();
    closeCareCardModal();
    closePhotoModal();
    closeMobileSidebar();
  }
});

initBranding();
initGcodeDropZone();
renderAll();
initBambuMonitor();
if (window.initTeamAudit) window.initTeamAudit();
