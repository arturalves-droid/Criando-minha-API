
/* API - Dev: Vagner Lima 03.11.2026 */

// Importa o módulo 'http' que é nativo do Node.js, usado para criar servidores web
const http = require('http');

// Cria uma variável (array) para simular nosso "Banco de dados" na memória RAM do servidor
// Se o servidor for reiniciado, esses dados voltam ao estado inicial
let pokemons = [
    { id: 1, nome: "Pikachu", tipo: "Elétrico" },
    { id: 2, nome: "Charmander", tipo: "Fogo" }
];

// --- FUNÇÕES AUXILIARES ---

// Cria uma função para padronizar e facilitar o envio de respostas JSON para o frontend
const enviarJSON = (res, statusCode, dados) => {
    res.writeHead(statusCode, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(dados));
};

// Função para ler o corpo (body) de requisições que enviam dados (como POST e PUT)
const receberBody = (req) => {
    return new Promise((resolve) => {
        let corpo = '';

        req.on('data', chunk => { corpo += chunk.toString(); });

        req.on('end', () => {
            resolve(corpo ? JSON.parse(corpo) : {});
        });
    });
};

// --- CRIAÇÃO DO SERVIDOR ---

const server = http.createServer(async (req, res) => {

    // --- MIDDLEWARE MANUAL: Configuração de CORS ---
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        res.writeHead(204);
        return res.end();
    }

    // --- ROTAS DO CRUD ---

    // Expressão Regular para verificar se a URL digitada tem o formato '/api/pokemons/NUMERO'
    const idMatch = req.url.match(/^\/api\/pokemons\/(\d+)$/);

    // Se a URL bater com a Regex, extraímos o número e convertemos para Inteiro
    const id = idMatch ? parseInt(idMatch[1]) : null;

    try {

        // 1. READ (GET) - Listar todos os Pokémons
        if (req.url === '/api/pokemons' && req.method === 'GET') {
            return enviarJSON(res, 200, pokemons);
        }

        // 2. READ (GET por ID) - Buscar um Pokémon específico
        if (idMatch && req.method === 'GET') {
            const pokemon = pokemons.find(p => p.id === id);

            if (!pokemon) return enviarJSON(res, 404, { mensagem: "Pokémon não encontrado!" });

            return enviarJSON(res, 200, pokemon);
        }

        // 3. CREATE (POST) - Adicionar um novo Pokémon
        if (req.url === '/api/pokemons' && req.method === 'POST') {

            const { nome, tipo } = await receberBody(req);

            if (!nome || !tipo) {
                return enviarJSON(res, 400, { mensagem: "Nome e Tipo são obrigatórios!" });
            }

            const novoPokemon = {
                id: pokemons.length > 0 ? pokemons[pokemons.length - 1].id + 1 : 1,
                nome,
                tipo
            };

            pokemons.push(novoPokemon);

            return enviarJSON(res, 201, novoPokemon);
        }

        // 4. UPDATE (PUT) - Atualizar um Pokémon existente
        if (idMatch && req.method === 'PUT') {

            const { nome, tipo } = await receberBody(req);

            const index = pokemons.findIndex(p => p.id === id);

            if (index === -1) return enviarJSON(res, 404, { mensagem: "Pokémon não encontrado!" });

            pokemons[index] = { id, nome, tipo };

            return enviarJSON(res, 200, {
                mensagem: "Pokémon atualizado com sucesso!",
                pokemon: pokemons[index]
            });
        }

        // 5. DELETE (DELETE) - Remover um Pokémon
        if (idMatch && req.method === 'DELETE') {

            const index = pokemons.findIndex(p => p.id === id);

            if (index === -1) return enviarJSON(res, 404, { mensagem: "Pokémon não encontrado!" });

            const pokemonRemovido = pokemons.splice(index, 1);

            return enviarJSON(res, 200, {
                mensagem: "Pokémon deletado com sucesso!",
                pokemon: pokemonRemovido[0]
            });
        }

        // --- FALLBACK (Rota Padrão) ---
        enviarJSON(res, 404, { mensagem: "Rota não encontrada" });

    } catch (erro) {
        enviarJSON(res, 500, { mensagem: "Erro interno no servidor" });
    }

});

// --- INICIALIZAÇÃO DO SERVIDOR ---

server.listen(3000, () => {
    console.log("🚀 Servidor Nativo rodando em: http://localhost:3000");
});
