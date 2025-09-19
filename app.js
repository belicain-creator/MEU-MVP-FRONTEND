const API = 'http://127.0.0.1:5000';

async function fetchReceitas(){
  const res = await fetch(API + '/receitas');
  const list = await res.json();
  const container = document.getElementById('receitas-container');
  container.innerHTML = '';
  if(!list.length) container.innerHTML = '<p>Nenhuma receita cadastrada.</p>';
  list.forEach(r => {
    const div = document.createElement('div');
    div.className = 'card';
    div.innerHTML = `<h3>${escapeHtml(r.titulo)}</h3>
                     <p><strong>Porções:</strong> ${r.porcoes || '-'}</p>
                     <p><strong>Ingredientes:</strong> ${escapeHtml(r.ingredientes || '')}</p>
                     <p><strong>Modo:</strong> ${escapeHtml(r.modo_preparo || '')}</p>
                     <div class="actions">
                       <button onclick="deleteReceita(${r.id})">Deletar</button>
                       <button onclick="buscarReceita(${r.id})">Ver</button>
                     </div>`;
    container.appendChild(div);
  });
}

async function deleteReceita(id){
  if(!confirm('Deletar esta receita?')) return;
  const res = await fetch(API + '/receitas/' + id, {method:'DELETE'});
  if(res.ok) fetchReceitas();
  else alert('Erro ao deletar');
}

async function buscarReceita(id){
  const res = await fetch(API + '/receitas/' + id);
  if(!res.ok){ alert('Não encontrada'); return; }
  const r = await res.json();
  alert('Receita: ' + r.titulo + '\n\nIngredientes:\n' + r.ingredientes + '\n\nModo:\n' + r.modo_preparo);
}

function escapeHtml(unsafe){
  return (unsafe || '')
   .replaceAll('&','&amp;')
   .replaceAll('<','&lt;')
   .replaceAll('>','&gt;')
   .replaceAll('"','&quot;')
   .replaceAll("'","&#039;");
}

document.getElementById('recipe-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const data = {
    titulo: document.getElementById('titulo').value.trim(),
    ingredientes: document.getElementById('ingredientes').value.trim(),
    modo_preparo: document.getElementById('modo').value.trim(),
    porcoes: parseInt(document.getElementById('porcoes').value) || null
  };
  const res = await fetch(API + '/receitas', {
    method: 'POST',
    headers: {'Content-Type':'application/json'},
    body: JSON.stringify(data)
  });
  if(res.status === 201){
    document.getElementById('recipe-form').reset();
    fetchReceitas();
  } else {
    const err = await res.json();
    alert('Erro: ' + (err.error || ''));
  }
});

// initial load
fetchReceitas();
