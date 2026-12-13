# Painel da Nollie

Integração do painel de cari17ribeiro/nollie-manager (1d95cbd) ao site principal. A pasta iniciada por sublinhado fica fora do site gerado por Jekyll. O servidor atende somente no computador da equipe.

Use Node 24, npm e GitHub CLI com acesso de escrita ao Nollie3D-Site. Dentro de _manager, execute `npm ci`, `npm run build` e `npm start`. Abra http://127.0.0.1:47381/. A sessão local do computador controla o acesso. Feche o servidor para encerrar o acesso. Use um único computador para administrar a loja.

Em Estoque, clique em Novo rolo. Informe o nome público e escolha a amostra ou reutilize uma das bolinhas coloridas. O lançamento registra a despesa e o rolo juntos. Um rolo com o mesmo RGB de uma cor inicial assume seu controle. Cores iniciais sem rolo podem ser retiradas pelo ×. O último rolo de cada RGB com saldo positivo define o nome no catálogo. A baixa no pedido ou a exclusão do último rolo disponível remove a cor. O custo de compra não altera os preços do site.

O servidor usa a autorização do GitHub CLI para atualizar filamentos.json na main. Só o nome público e a cor são enviados. Se o envio falhar, use Reenviar cores após restabelecer o acesso. O painel não sobrescreve mudanças externas conflitantes.

Dados privados ficam em ~/.nollie-manager/painel.sqlite ou na pasta NOLLIE_DATA_DIR indicada pelo atalho. Faça uma cópia desse arquivo com o painel fechado para backup. Não inclua o banco em commits. O painel não importa registros do sistema anterior.
