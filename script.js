
// Chave usada para salvar e recuperar as tarefas no LocalStorage
var STORAGE_KEY = 'lista_tarefas';

// Filtro de status ativo (padrão: exibir todas)
var filtroAtual = 'todas';

// ID da tarefa que está sendo editada no modal
var editandoId = null;


// LOCALSTORAGE — SALVAR E CARREGAR TAREFAS

function carregarTarefas() {
  var dados = localStorage.getItem(STORAGE_KEY);
  return dados ? JSON.parse(dados) : [];
}

/**
 * Salva o array de tarefas no LocalStorage como JSON.
 * @param {Array} lista 
 */
function salvarTarefas(lista) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(lista));
}

// Inicializa o array de tarefas a partir do LocalStorage
var tarefas = carregarTarefas();

/**
 * Exibe ou oculta uma mensagem de erro pelo ID do elemento.
 * @param {string}  id     
 * @param {boolean} mostrar 
 */
function toggleErro(id, mostrar) {
  var el = document.getElementById(id);
  if (mostrar) {
    el.classList.add('visible');
  } else {
    el.classList.remove('visible');
  }
}

/**
 * @returns {boolean} verdadeiro se todos os campos obrigatórios estão preenchidos
 */
function validarFormulario() {
  var titulo     = document.getElementById('titulo').value.trim();
  var descricao  = document.getElementById('descricao').value.trim();
  var data       = document.getElementById('data').value;
  var prioridade = document.getElementById('prioridade').value;

  
  toggleErro('err-titulo',     !titulo);
  toggleErro('err-descricao',  !descricao);
  toggleErro('err-data',       !data);
  toggleErro('err-prioridade', !prioridade);

  return titulo && descricao && data && prioridade;
}


// CADASTRO DE TAREFA

function adicionarTarefa() {
  // Para se a validação falhar
  if (!validarFormulario()) return;

 
  var novaTarefa = {
    id:         Date.now(),
    titulo:     document.getElementById('titulo').value.trim(),
    descricao:  document.getElementById('descricao').value.trim(),
    data:       document.getElementById('data').value,
    prazo:      document.getElementById('prazo').value, 
    prioridade: document.getElementById('prioridade').value,
    status:     'Pendente' 
  };

  // Adiciona ao array e salva no LocalStorage
  tarefas.push(novaTarefa);
  salvarTarefas(tarefas);

  limparFormulario();
  
  renderTarefas();
}

/**
 * Limpa todos os campos do formulário de cadastro
 */
function limparFormulario() {
  document.getElementById('titulo').value     = '';
  document.getElementById('descricao').value  = '';
  document.getElementById('data').value       = '';
  document.getElementById('prazo').value      = ''; 
  document.getElementById('prioridade').value = '';

  // Oculta todos os erros
  var erros = ['err-titulo', 'err-descricao', 'err-data', 'err-prioridade'];
  erros.forEach(function(id) {
    toggleErro(id, false);
  });
}


// RENDERIZAÇÃO DA LISTA DE TAREFAS

function renderTarefas() {
  var container = document.getElementById('task-list');
  var busca     = document.getElementById('busca').value.toLowerCase().trim();

  // Filtra as tarefas conforme status e busca
  var visiveis = tarefas.filter(function(t) {
    var passaStatus = filtroAtual === 'todas' || t.status === filtroAtual;
    var passaBusca  = t.titulo.toLowerCase().includes(busca);
    return passaStatus && passaBusca;
  });

  // Limpa o container 
  container.innerHTML = '';

  // Exibe mensagem se não há tarefas para mostrar
  if (visiveis.length === 0) {
    var aviso = document.createElement('div');
    aviso.className = 'empty-msg';

    var icone = document.createElement('span');
    icone.className   = 'icon';
    icone.textContent = '📋';

    aviso.appendChild(icone);
    aviso.appendChild(document.createTextNode('Nenhuma tarefa encontrada.'));
    container.appendChild(aviso);

    atualizarStats();
    return;
  }

  // Cria e adiciona um card para cada tarefa visível
  visiveis.forEach(function(t) {
    var card = criarCardTarefa(t);
    container.appendChild(card);
  });

  atualizarStats();
}
// Parâmetro: tarefa — objeto com os dados da tarefa

function criarCardTarefa(tarefa) {
  // Formata a data de criação 
  var dataFormatada = tarefa.data
    ? new Date(tarefa.data + 'T00:00:00').toLocaleDateString('pt-BR')
    : '—';

  // Classes CSS dos badges
  var classPrioridade = 'badge badge-' + tarefa.prioridade;
  var classStatus     = 'badge badge-' + tarefa.status;
  var cardClass       = tarefa.status === 'Concluída' ? 'task-card done' : 'task-card';
  var checkClass      = tarefa.status === 'Concluída' ? 'task-check checked' : 'task-check';

  // Elemento raiz do card 
  var card      = document.createElement('article');
  card.className  = cardClass;
  card.dataset.id = tarefa.id;

  //Checkbox de conclusão
  var check     = document.createElement('div');
  check.className = checkClass;
  check.title     = 'Marcar como concluída';
  check.addEventListener('click', function() {
    alternarStatus(tarefa.id);
  });

  // Corpo do card 
  var body      = document.createElement('div');
  body.className = 'task-body';

  // Cabeçalho com título
  var header    = document.createElement('div');
  header.className = 'task-header';

  var titulo    = document.createElement('span');
  titulo.className   = 'task-title';
  titulo.textContent = tarefa.titulo;
  header.appendChild(titulo);

  // Descrição
  var desc      = document.createElement('p');
  desc.className   = 'task-desc';
  desc.textContent = tarefa.descricao;

  // Metadados: badges de prioridade e status
  var meta      = document.createElement('div');
  meta.className = 'task-meta';

  var badgePrio = document.createElement('span');
  badgePrio.className   = classPrioridade;
  badgePrio.textContent = tarefa.prioridade;

  var badgeStat = document.createElement('span');
  badgeStat.className   = classStatus;
  badgeStat.textContent = tarefa.status;

  // Bloco de datas (criação + prazo)
  var datas     = document.createElement('div');
  datas.className = 'task-dates';

  // Data de criação (sempre exibe)
  var dataCriacao = document.createElement('span');
  dataCriacao.className   = 'task-date';
  dataCriacao.textContent = '📅 Criado: ' + dataFormatada;
  datas.appendChild(dataCriacao);

  // Data de prazo 
  if (tarefa.prazo) {
    var prazoFormatado = new Date(tarefa.prazo + 'T00:00:00').toLocaleDateString('pt-BR');

    // Verifica se o prazo está vencido ou é hoje para destacar em vermelho
    var hoje      = new Date();
    hoje.setHours(0, 0, 0, 0);
    var dataPrazo = new Date(tarefa.prazo + 'T00:00:00');
    var urgente   = dataPrazo <= hoje && tarefa.status !== 'Concluída';

    var spanPrazo = document.createElement('span');
    spanPrazo.className   = urgente ? 'task-date prazo-urgente' : 'task-date';
    spanPrazo.textContent = '⏰ Prazo: ' + prazoFormatado;
    datas.appendChild(spanPrazo);
  }

  // Monta os metadados
  meta.appendChild(badgePrio);
  meta.appendChild(badgeStat);
  meta.appendChild(datas);

  // Monta o corpo
  body.appendChild(header);
  body.appendChild(desc);
  body.appendChild(meta);

  // Botões de ação 
  var actions   = document.createElement('div');
  actions.className = 'task-actions';

  var btnEditar = document.createElement('button');
  btnEditar.className   = 'icon-btn';
  btnEditar.textContent = '✏️ Editar';
  btnEditar.title       = 'Editar tarefa';
  btnEditar.addEventListener('click', function() {
    abrirModal(tarefa.id);
  });

  var btnExcluir = document.createElement('button');
  btnExcluir.className   = 'icon-btn del';
  btnExcluir.textContent = '🗑 Excluir';
  btnExcluir.title       = 'Excluir tarefa';
  btnExcluir.addEventListener('click', function() {
    excluirTarefa(tarefa.id);
  });

  actions.appendChild(btnEditar);
  actions.appendChild(btnExcluir);

  // Monta o card completo 
  card.appendChild(check);
  card.appendChild(body);
  card.appendChild(actions);

  return card;
}

// ATUALIZAÇÃO DOS CONTADORES NO CABEÇALHO

function atualizarStats() {
  var total      = tarefas.length;
  var concluidas = tarefas.filter(function(t) {
    return t.status === 'Concluída';
  }).length;
  var pendentes  = total - concluidas;

  document.getElementById('stat-total').textContent     = total;
  document.getElementById('stat-pendente').textContent  = pendentes;
  document.getElementById('stat-concluida').textContent = concluidas;
}


// FILTROS DE STATUS

/**
 * @param {HTMLElement} btn - 
 */
function setFiltro(btn) {
  document.querySelectorAll('.filter-btn').forEach(function(b) {
    b.classList.remove('active');
  });

  btn.classList.add('active');
  filtroAtual = btn.dataset.filter;

  renderTarefas();
}


// AÇÕES: CONCLUIR E EXCLUIR

/**
 * @param {number} id - ID da tarefa
 */
function alternarStatus(id) {
  var tarefa = tarefas.find(function(t) { return t.id === id; });
  if (!tarefa) return;

  tarefa.status = tarefa.status === 'Concluída' ? 'Pendente' : 'Concluída';

  salvarTarefas(tarefas);
  renderTarefas();
}

/**
 * Remove uma tarefa após confirmação do usuário.
 * @param {number} id - ID da tarefa a excluir
 */
function excluirTarefa(id) {
  if (!confirm('Deseja realmente excluir esta tarefa?')) return;

  tarefas = tarefas.filter(function(t) { return t.id !== id; });

  salvarTarefas(tarefas);
  renderTarefas();
}


// MODAL DE EDIÇÃO

/**
 * @param {number} id - ID da tarefa a editar
 */
function abrirModal(id) {
  var tarefa = tarefas.find(function(t) { return t.id === id; });
  if (!tarefa) return;

  editandoId = id;

  // Preenche os campos com os dados atuais da tarefa
  document.getElementById('edit-titulo').value     = tarefa.titulo;
  document.getElementById('edit-descricao').value  = tarefa.descricao;
  document.getElementById('edit-data').value       = tarefa.data;
  document.getElementById('edit-prazo').value      = tarefa.prazo || ''; 
  document.getElementById('edit-prioridade').value = tarefa.prioridade;
  document.getElementById('edit-status').value     = tarefa.status;

  // Oculta erros anteriores
  ['err-edit-titulo', 'err-edit-descricao', 'err-edit-data'].forEach(function(id) {
    toggleErro(id, false);
  });

  document.getElementById('modal').classList.add('open');
}

/**
 * Fecha o modal de edição.
 */
function fecharModal() {
  document.getElementById('modal').classList.remove('open');
  editandoId = null;
}

/**
 * Salva as alterações feitas no modal e atualiza a tarefa.
 */
function salvarEdicao() {
  var titulo    = document.getElementById('edit-titulo').value.trim();
  var descricao = document.getElementById('edit-descricao').value.trim();
  var data      = document.getElementById('edit-data').value;
  var prazo     = document.getElementById('edit-prazo').value; 

  // Valida os campos obrigatórios 
  toggleErro('err-edit-titulo',    !titulo);
  toggleErro('err-edit-descricao', !descricao);
  toggleErro('err-edit-data',      !data);

  if (!titulo || !descricao || !data) return;

  // Atualiza os dados da tarefa
  var tarefa = tarefas.find(function(t) { return t.id === editandoId; });
  if (!tarefa) return;

  tarefa.titulo     = titulo;
  tarefa.descricao  = descricao;
  tarefa.data       = data;
  tarefa.prazo      = prazo; // salva o prazo (pode ser vazio se foi apagado)
  tarefa.prioridade = document.getElementById('edit-prioridade').value;
  tarefa.status     = document.getElementById('edit-status').value;

  salvarTarefas(tarefas);
  fecharModal();
  renderTarefas();
}

// Botão de adicionar tarefa
document.getElementById('btn-adicionar')
  .addEventListener('click', adicionarTarefa);

// Campo de busca 
document.getElementById('busca')
  .addEventListener('input', renderTarefas);

// Botões de filtro
document.querySelectorAll('.filter-btn').forEach(function(btn) {
  btn.addEventListener('click', function() {
    setFiltro(btn);
  });
});

// Botão fechar modal
document.getElementById('btn-fechar-modal')
  .addEventListener('click', fecharModal);

// Fechar modal clicando no fundo
document.getElementById('modal')
  .addEventListener('click', function(e) {
    if (e.target === document.getElementById('modal')) {
      fecharModal();
    }
  });

// Botão salvar edição
document.getElementById('btn-salvar-edicao')
  .addEventListener('click', salvarEdicao);


// INICIALIZAÇÃO


(function init() {
  // Preenche a data de hoje
  var hoje = new Date().toISOString().split('T')[0];
  document.getElementById('data').value = hoje;

  // Renderiza a lista inicial com os dados do LocalStorage
  renderTarefas();
})();