# Política de segurança

## Versões suportadas

O projeto ainda não tem releases. Só a versão atual da branch `master` recebe correções de segurança.

## Como reportar uma vulnerabilidade

**Não abra uma issue pública.** Use o relatório privado do GitHub: aba **Security** do repositório → **Report a vulnerability**.

Inclua, se possível:

- o que acontece e qual o impacto (ex.: texto da página saindo da máquina);
- como reproduzir: página, texto selecionado, configurações da extensão, navegador e versão do Ollama;
- a versão (commit) da extensão.

As respostas são feitas com o melhor esforço. Depois da correção, a vulnerabilidade pode ser divulgada num aviso de segurança do repositório, com crédito a quem reportou, se essa pessoa quiser.

## Modelo de segurança

A extensão traduz o texto selecionado usando **somente** um Ollama local. Ela foi feita para que:

- o conteúdo da página nunca saia da máquina: o endpoint só aceita `http://localhost` ou `http://127.0.0.1`, sem caminho, query ou credenciais, e redirecionamentos são recusados;
- a extensão peça só as permissões `storage` e acesso a `localhost`/`127.0.0.1`;
- o service worker só aceite pedidos de tradução vindos da própria extensão;
- a interface injetada na página fique num shadow root fechado e mostre a tradução como texto, nunca como HTML;
- o texto selecionado seja enviado ao modelo como dado a traduzir, delimitado por tags com um valor aleatório por requisição.

## Escopo

São vulnerabilidades, por exemplo:

- texto da página ou configurações enviados para fora da máquina;
- contorno da política de endpoint (aceitar host fora do loopback, credenciais ou redirecionamento);
- uma página web ou outra extensão conseguir disparar traduções, ler a tradução ou alterar a interface da extensão;
- injeção de HTML ou script pela tradução exibida.

Ficam fora do escopo:

- vulnerabilidades do próprio Ollama ou dos modelos;
- liberar origens amplas em `OLLAMA_ORIGINS` (ex.: `chrome-extension://*`); a documentação orienta liberar só o ID da extensão;
- o modelo obedecer instruções escritas no texto selecionado, quando o efeito se limita a uma tradução errada (limitação conhecida, monitorada pelos evals);
- ataques que exigem a máquina já comprometida ou outra extensão com permissões maiores.
