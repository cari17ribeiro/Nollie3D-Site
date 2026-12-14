# Painel da Nollie

Integração do painel de cari17ribeiro/nollie-manager (1d95cbd) ao site principal. A pasta iniciada por sublinhado fica fora do site gerado por Jekyll. O painel da equipe usa o servidor local e a interface pública compilada em manager/. Nunca copie dados para o repositório.

Use Node 24, npm e GitHub CLI com acesso de escrita ao Nollie3D-Site. Instale cloudflared no PATH ou na pasta do servidor. Dentro de _manager, execute `npm ci`, `npm run build` e `npm start`. Abra http://127.0.0.1:47381/. Ao atualizar a interface, publique o index.html e assets de dist em manager/, preservando conexao.json. Mantenha uma única instância do servidor.

No PC, abra Equipe e crie um convite por aparelho. A pessoa deve ler o QR ou abrir o link no navegador habitual e aceitar em até 15 minutos. Depois, use https://nollie3d.com/manager/ no mesmo navegador. O acesso vale 90 dias, permite todas as operações financeiras e pode ser revogado no PC. Limpar os dados do navegador exige novo convite. Somente a interface local administra acessos.

O computador precisa estar ligado e conectado. O acesso externo usa um Cloudflare Quick Tunnel temporário, sem garantia de disponibilidade. O servidor renova o endereço em manager/conexao.json via GitHub CLI. Para uso contínuo, prefira um túnel gerenciado com endereço fixo. Apenas mensagens cifradas por dispositivo passam pelo túnel. Os convites e as chaves em painel.sqlite são sigilosos.

Em Estoque, clique em Novo rolo. Informe o nome público e escolha a amostra ou reutilize uma das bolinhas coloridas. O lançamento registra a despesa e o rolo juntos. Um rolo com o mesmo RGB de uma cor inicial assume seu controle. Cores iniciais sem rolo podem ser retiradas pelo ×. O último rolo de cada RGB com saldo positivo define o nome no catálogo. A baixa no pedido ou a exclusão do último rolo disponível remove a cor. O custo de compra não altera os preços do site.

O servidor usa a autorização do GitHub CLI para atualizar filamentos.json na main. Só o nome público e a cor são enviados. Se o envio falhar, use Reenviar cores após restabelecer o acesso. O painel não sobrescreve mudanças externas conflitantes.

Dados privados ficam em ~/.nollie-manager/painel.sqlite ou na pasta NOLLIE_DATA_DIR indicada pelo atalho. Faça uma cópia desse arquivo com o painel fechado para backup. Não inclua o banco em commits. O painel não importa registros do sistema anterior.
