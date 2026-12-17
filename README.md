# Leituras sem Fronteiras — protótipo FUVEST 2028

Primeira versão visual estática da plataforma educacional do Núcleo de Educação do Laboratório de Análise Internacional.

## O que já funciona
- Página inicial responsiva (celular, tablet e computador).
- Identidade visual em tons de laranja e estética editorial.
- Biblioteca com as nove obras da lista FUVEST 2028.
- Busca por título/autora/ano e filtros por período.
- Janela de detalhes para cada obra.
- Questão demonstrativa com correção e opção de refazer.
- Navegação mobile.

## Como visualizar
Basta abrir `index.html` no navegador. Não é necessário instalar nada.

## Como publicar no GitHub Pages
1. Descompacte o projeto.
2. Entre no repositório `leiturasemfronteiras.github.io`.
3. Clique em **Add file → Upload files**.
4. Envie `index.html`, `styles.css`, `app.js` e a pasta `supabase`.
5. Faça commit.
6. Em **Settings → Pages**, selecione `Deploy from a branch`, branch `main`, pasta `/ (root)`, e salve.
7. Aguarde a publicação. O endereço será `https://leiturasemfronteiras.github.io` se o nome do usuário e do repositório corresponderem.

## Supabase
O arquivo `supabase/schema.sql` é um ponto de partida para o banco de dados. Ele ainda não está conectado ao protótipo. Antes de conectar a aplicação, será necessário:
- executar o SQL no SQL Editor do Supabase;
- configurar autenticação dos editores;
- revisar as políticas RLS;
- inserir apenas a chave pública/publishable no frontend;
- nunca publicar a `service_role` key ou a senha do banco.

## Conteúdo
Os detalhes das obras estão deliberadamente em estado inicial. Os materiais didáticos devem ser escritos/revisados pela equipe e as questões devem ser identificadas quanto à origem (questão oficial, adaptada ou autoral). A pergunta demonstrativa da página inicial é autoral e trata da composição da lista, não é questão oficial da FUVEST.

## Lista 2028
Conselhos à minha filha — Nísia Floresta (1842)  
Nebulosas — Narcisa Amália (1872)  
Memórias de Martha — Júlia Lopes de Almeida (1899)  
João Miguel — Rachel de Queiroz (1932)  
A paixão segundo G. H. — Clarice Lispector (1964)  
Geografia — Sophia de Mello Breyner Andresen (1967)  
Balada de amor ao vento — Paulina Chiziane (1990)  
Canção para ninar menino grande — Conceição Evaristo (2018)  
A visão das plantas — Djaimilia Pereira de Almeida (2019)

Fonte da lista: https://www.fuvest.br/fuvest-renova-sua-lista-de-leituras-obrigatorias-para-o-vestibular-2026-2029/
98
