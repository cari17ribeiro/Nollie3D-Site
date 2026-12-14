# Manager da Nollie

Acesse https://nollie3d.com/manager/ pelo navegador. A conta administradora cria convites em Equipe e pode revogar o acesso ou redefinir a senha com outro convite. Envie cada link em particular. Ele só funciona uma vez, com o e-mail autorizado, e vence em 24 horas. A sessão dura sete dias. Todos os membros gerenciam pedidos, custos, estoque e resultados.

## Publicação

A interface usa React e Vite. Em _manager, execute `npm ci` e `npm run build` com Node 24. Substitua o index.html e os assets em manager/ pelos gerados em dist/. O GitHub Pages publica o site a partir de main. Mantenha o banco, links de ativação e credenciais fora do Git.

O Worker nollie-gestao usa Wrangler 4 e D1 com a variável DB. A configuração está em wrangler.jsonc. Confirme a conta com `wrangler whoami`. O esquema de drizzle/0001_manager.sql já foi aplicado na produção. Teste com `wrangler deploy --dry-run` antes de publicar mudanças do serviço com `wrangler deploy`. Atualize src/endpoint.js e ../cores-nollie.js se o endereço do Worker mudar.

## Dados

A tabela dashboard armazena o estado compartilhado e o catálogo na mesma atualização, com controle de revisão. O limite preventivo por estado é 1,8 MB. Planeje separar os registros por tabela antes de atingir esse volume. accounts, sessions e attempts controlam acesso e tentativas. Não há cadastro público. A recuperação de administrador exige acesso autorizado ao D1 para emitir outro convite, invalidando a geração de sessões anterior.

O endereço /cores expõe somente nome e cor. Os geradores consultam a cada 30 segundos enquanto visíveis. Quando o serviço está indisponível, as cores são apenas uma simulação. O painel consulta alterações a cada 15 segundos. O plano gratuito tem cotas diárias e pode interromper o serviço ao atingir o limite.
