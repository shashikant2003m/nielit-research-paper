-- Run AFTER you create the admin user in Supabase > Authentication > Users.
-- Replace the email below with the email you used for that user.

update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role": "admin"}'::jsonb
where email = 'admin@example.com';

-- Check it worked: this should return 1 row with role = admin
select email, raw_app_meta_data ->> 'role' as role
from auth.users
where email = 'admin@example.com';
