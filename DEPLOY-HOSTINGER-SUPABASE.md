# Publicar na Hostinger com PostgreSQL no Supabase

## Arquitetura deste projeto

- Site React/Vite: uma Web App Hostinger.
- API NestJS/Prisma: outra Web App Hostinger.
- Formulário de contacto por email (`server.js`): terceira Web App Hostinger.
- PostgreSQL: projeto Supabase ligado à API.

O serviço de email está separado no código atual. Para manter o formulário a guardar a mensagem na API e também enviar o email, publique os três apps.

## 1. Criar e ligar a base de dados

1. Crie um projeto PostgreSQL no Supabase.
2. Publique primeiro a Web App da API (passo 2 abaixo).
3. No painel dessa Web App, abra **Database → Connect → Supabase** e ligue o projeto. A Hostinger pode preencher as variáveis de conexão automaticamente.
4. Confirme que `DATABASE_URL` está disponível às etapas de build da aplicação.

## 2. Publicar a API NestJS

Crie uma Web App a partir do repositório GitHub:

- Root directory: `backend`
- Framework: NestJS
- Package manager: npm
- Build command inicial: `npm run build`
- Entry file: `dist/main.js` (se a Hostinger pedir um ficheiro de entrada)
- Variáveis privadas:
  - `DATABASE_URL` — ligação PostgreSQL do Supabase; usar a ligação indicada pelo assistente da Hostinger.
  - `ADMIN_USERNAME`
  - `ADMIN_PASSWORD`
  - `JWT_SECRET` — segredo aleatório com pelo menos 32 caracteres.
  - `WEB_ORIGIN` — origem pública do site, por exemplo `https://exemplo.com`.
  - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`

Depois de ligar a base, altere o Build command para:

```text
npm run prisma:migrate && npm run build
```

Guarde e faça redeploy para aplicar as migrações Prisma. O comando de início já está definido no `package.json` como `node dist/main.js`.

A migração `20261210130000_skill_display_placement` cria a escolha entre a grelha estática e a faixa horizontal, repõe as seis tecnologias estáticas caso ainda não existam e transfere para a faixa as tecnologias já usadas nos projetos. Depois do redeploy, a página **Admin → Skills** permite editar, remover e mudar as tecnologias de secção.

## 3. Carregar o conteúdo inicial

Depois de aplicar as migrações, execute o seed estático uma vez a partir da pasta raiz do repositório, apontando temporariamente `DATABASE_URL` para o Supabase:

```powershell
$env:DATABASE_URL = Read-Host "Cole a DATABASE_URL do Supabase"
npm run seed:static
Remove-Item Env:DATABASE_URL
```

O seed só acrescenta registos em falta e preserva os que já existem. Não partilhe a URL da base de dados.

## 4. Publicar o serviço de email

Crie outra Web App do mesmo repositório:

- Root directory: `./`
- Framework: Other (ou Node.js)
- Entry file: `server.js`
- Build command: nenhum
- Variáveis privadas: `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `CONTACT_TO`, `WEB_ORIGIN`.

Não defina `PORT` manualmente; o serviço usa a porta atribuída pela plataforma.

## 5. Publicar o site React

Crie a Web App do frontend:

- Root directory: `./`
- Framework: Vite
- Package manager: npm
- Build command: `npm run build`
- Output directory: `dist`
- Variáveis de build:
  - `VITE_API_URL` — URL público da API NestJS terminado em `/api`.
  - `VITE_CONTACT_API_URL` — URL público do serviço `server.js` terminado em `/api/contact`.

Os valores `VITE_*` ficam visíveis no bundle do browser; use-os apenas para URLs públicas, nunca para passwords ou chaves privadas.

## Antes de importar o repositório

Envie para o GitHub as alterações locais que quer publicar. O `.gitignore` do projeto exclui ficheiros `.env`; mantenha credenciais apenas nas variáveis privadas da Hostinger ou na configuração segura do Supabase.
