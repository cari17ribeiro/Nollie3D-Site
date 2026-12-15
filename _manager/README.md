# Manager da Nollie

## Parcerias

Modelos aplica um ponto de partida para a capa e para o tema. Elementos permite montar a capa e o rodapé com até 40 camadas ao todo. Selecione um elemento para mover, girar, alterar tamanho, cor e transparência ou fixar sua posição. As coordenadas são proporcionais à área. O catálogo se ajusta à tela separadamente. Proporção controla o formato e o enquadramento de cada foto. Confira a leitura do texto na prévia de celular antes de salvar.

Na aba Vitrine e no portal, toque no texto, na foto ou no preço para editar. Estilo controla tema, fonte, cor e disposição. Organizar permite arrastar ou mover com as setas. Ver prévia oculta as ferramentas e os itens ocultos. O botão Celular simula a largura de 390 px em uma tela maior. Concluir fecha apenas o painel de edição. Salvar e publicar aplica as alterações de uma só vez, com até seis novas fotos por vez. Alterações locais se perdem ao recarregar.

Em Parcerias → Acordos, crie um negócio e defina a parte da Nollie no lucro. O endereço é permanente. Em Vitrine, preencha o perfil e os produtos e publique a loja. Apenas a administração gera o convite privado do lojista. Use o formulário da própria vitrine. A opção Equipe dá acesso ao painel interno. Convites duram 24 horas e funcionam uma vez. Revogar ou renovar invalida as sessões anteriores.

Registre pagamentos confirmados em Venda, com uma referência única por parceiro. Custos unitários são multiplicados pela quantidade e os custos do pedido entram uma única vez. O histórico usa a regra vigente ao salvar e registra o responsável pelo repasse. Repasses apenas controla acertos manuais. Ele não movimenta dinheiro nem altera o lucro da aba Dashboard. Exporte o CSV por parceiro para conferir o fechamento.

Aplique drizzle/0002_partners.sql uma vez no D1 antes do primeiro deploy da galeria. Mantenha cadastros e acordos reais fora do repositório. Rode `node --test partners.test.js` com Node 24. O build do Manager inclui as pastas parcerias e gallery de dist, que também devem ser copiadas para manager/. A galeria pública e o portal usam os arquivos de gallery no Worker. Ao editar o formulário compartilhado, publique o Worker e o Manager.

Acesse https://nollie3d.com/manager/ pelo navegador. A conta administradora cria convites em Equipe e pode revogar o acesso ou redefinir a senha com outro convite. Envie cada link em particular. Ele só funciona uma vez, com o e-mail autorizado, e vence em 24 horas. A sessão dura sete dias. Todos os membros gerenciam pedidos, custos, estoque e resultados.

## Publicação

A interface usa React e Vite. Em _manager, execute `npm ci` e `npm run build` com Node 24. Substitua o index.html e os assets em manager/ pelos gerados em dist/. O GitHub Pages publica o site a partir de main. Mantenha o banco, links de ativação e credenciais fora do Git.

O Worker nollie-gestao usa Wrangler 4 e D1 com a variável DB. A configuração está em wrangler.jsonc. Confirme a conta com `wrangler whoami`. O esquema de drizzle/0001_manager.sql já foi aplicado na produção. Teste com `wrangler deploy --dry-run` antes de publicar mudanças do serviço com `wrangler deploy`. Atualize src/endpoint.js e ../cores-nollie.js se o endereço do Worker mudar.

## Dados

A tabela dashboard armazena o estado compartilhado e o catálogo na mesma atualização, com controle de revisão. O limite preventivo por estado é 1,8 MB. Planeje separar os registros por tabela antes de atingir esse volume. accounts, sessions e attempts controlam acesso e tentativas. Não há cadastro público. A recuperação de administrador exige acesso autorizado ao D1 para emitir outro convite, invalidando a geração de sessões anterior.

O endereço /cores expõe somente nome e cor. Os geradores consultam a cada 30 segundos enquanto visíveis. Quando o serviço está indisponível, as cores são apenas uma simulação. O painel consulta alterações a cada 15 segundos. O plano gratuito tem cotas diárias e pode interromper o serviço ao atingir o limite.
