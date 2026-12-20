# Frota & Diárias

Aplicação estática de ficheiro único (`frota_diarias.html`) para registo de turnos, diárias e abastecimentos. Os dados operacionais ficam no `localStorage` do navegador; não são partilhados entre dispositivos.

## Ambientes

O ambiente é escolhido por `?env=demo|homolog|prod` ou pelo segmento do caminho `/demo/`, `/homolog/` ou `/prod/`. Os dados têm chaves separadas (`demo_`, `hml_` e `prod_`). A limpeza pede confirmação dupla apenas em `prod`.

O ambiente de demonstração inclui dados fictícios e estas credenciais de teste:

- Motorista: `joao` / `1234`
- Motorista: `carlos` / `1234`
- PIN do gestor: `1234`

Estas credenciais estão habilitadas apenas em demo/homolog e a autenticação no browser não é segura. Em `prod`, o login local está bloqueado até à integração com um backend autenticado.

## Promoção e publicação

1. Desenvolver e validar a experiência na demonstração (`main`, `?env=demo`).
2. Promover as alterações de `main` para a branch `homolog` através de pull request e validar com `?env=homolog`.
3. Promover a versão aprovada para produção criando uma tag `v*` (por exemplo, `v1.0.0`) sobre o commit aprovado.

O workflow `.github/workflows/deploy.yml` é acionado em `main`, `homolog` e tags `v*`. Em cada execução, copia `frota_diarias.html` para `dist/demo/index.html`, `dist/homolog/index.html` e `dist/prod/index.html`. Apenas `dist/site` (o índice e a demo) é enviado ao GitHub Pages; as pastas de homologação e produção não são publicadas. O workflow não insere tokens nem credenciais no HTML.

Ative GitHub Pages nas definições do repositório, selecionando GitHub Actions como origem. Só a demo será publicada, mesmo quando o workflow for executado a partir de `homolog` ou de uma tag. Em repositórios privados, confirme que o plano/organização permite GitHub Pages privado. Não exponha homologação ou produção publicamente.

## Espelhamento opcional no Google Sheets

O Apps Script está em `apps_script/Code.gs`. Para o configurar:

1. Crie ou abra a folha de cálculo de destino e, em **Extensões → Apps Script**, cole o conteúdo de `apps_script/Code.gs`.
2. Em **Definições do projeto → Propriedades do script**, crie `FROTA_API_TOKEN` com um token forte, único e guardado fora do repositório.
3. Publique como **Implementar → Nova implementação → Aplicação Web**. Escolha a identidade de execução apropriada e limite o acesso ao público/utilizadores autorizados pela sua política; copie o URL `/exec`.
4. No painel do gestor da aplicação, introduza esse URL e o token e selecione **Ativar nesta sessão**. O URL/token ficam apenas no `sessionStorage` dessa sessão do navegador. Os novos registos são enviados para `<prefix>Ponto` ou `<prefix>Combustivel`; as folhas e os cabeçalhos são criados quando necessário.
5. Confirme os registos diretamente na folha. O envio cross-origin do browser não consegue ler a resposta do Apps Script, pelo que a interface não pode confirmar que o servidor aceitou o lançamento.

Para testar o endpoint com `curl`, inclua o token configurado nas propriedades do script e o prefixo correspondente ao ambiente:

```sh
curl -L -X POST "https://script.google.com/macros/s/SEU_DEPLOYMENT_ID/exec" \
  -H "Content-Type: application/json" \
  -d '{
    "token": "TOKEN_CONFIGURADO_NO_SCRIPT_PROPERTIES",
    "env": "demo",
    "prefix": "demo_",
    "type": "TURNO",
    "user": "joao",
    "name": "João Silva",
    "date": "2026-12-20",
    "details": "ABC-1D23 · 120 km",
    "value": 200
  }'
```

O token enviado por um browser pode ser visto por qualquer utilizador desse browser e não protege uma aplicação pública contra abuso. Use esta integração apenas em demonstração/homologação controlada; antes de produção com utilizadores externos, coloque o segredo num backend autenticado e faça o encaminhamento server-side. Nunca inclua tokens reais, PINs definitivos ou credenciais de folhas no HTML ou no Git.
