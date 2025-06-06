# Svelte BP

### Setup Supabase

#### Local Development

This repo is ready to run locally with [Supabase CLI](https://supabase.com/docs/guides/cli). Supabase CLI is installed locally after running `npm install` above.

Having [Docker Desktop](https://www.docker.com/products/docker-desktop) installed is the only prerequisite for using Supabase CLI. Make sure Docker Desktop is running before running the commands below.

To start Supabase locally run:

```sh
npx supabase start
```

Now you can access your local Supabase Studio dashboard at [http://localhost:54323](http://localhost:54323).

At the end of the starting process, Supabase CLI will output values you'll need to set in your `.env.local` file for local development. You can also print this information at any time by running `npx supabase status`.

```sh
npx supabase status -o env --override-name api.url="PUBLIC_SUPABASE_URL" --override-name auth.anon_key="PUBLIC_SUPABASE_ANON_KEY" --override-name auth.service_role_key="PRIVATE_SUPABASE_SERVICE_ROLE"
```

See [/supabase/config.toml](/supabase/config.toml) for the local Supabase configuration. Here is a list of settings you'll probably want to change in the default configuration:

- [ ] `project_id`
- [ ] `auth.external.<providers_you_want_to_support>`

As a next step, you'll apply the initial database migration to your local Supabase instance:

```sh
npx supabase db reset
```

#### Going to Production

To start you'll need at least a free [Supabase account](https://app.supabase.io/) and a Supabase project created for your app.

After you have your account, you can login with the CLI:

```sh
npx supabase login
```

Follow the instructions from the CLI to authenticate with your Supabase account.

Next, you can proceed to link your local Supabase project to your hosted Supabase project. This will allow you to deploy your local database schema to your hosted project.

```sh
npx supabase link
```

Follow the instructions from the CLI to link your local project to your hosted project.

Finally, you can deploy your local database schema to your hosted project.

```sh
npx supabase db push
```
