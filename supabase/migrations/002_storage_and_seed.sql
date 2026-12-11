-- ============================================================================
-- GOWTHAM.EXE — Milestone 6: Storage Bucket Policies & Safe Initial Seed
-- ============================================================================
-- Run AFTER 001_initial_schema.sql in Supabase Dashboard -> SQL Editor.
-- ============================================================================

-- 1. Create public-read / admin-write media bucket for portrait & project images
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'portfolio-media',
  'portfolio-media',
  true,
  5242880, -- 5 MB limit
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = true,
    file_size_limit = 5242880,
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

-- Storage RLS policies
drop policy if exists "Public read portfolio media" on storage.objects;
create policy "Public read portfolio media"
on storage.objects for select
using (bucket_id = 'portfolio-media');

drop policy if exists "Admin upload portfolio media" on storage.objects;
create policy "Admin upload portfolio media"
on storage.objects for insert
with check (bucket_id = 'portfolio-media' and public.is_admin());

drop policy if exists "Admin update portfolio media" on storage.objects;
create policy "Admin update portfolio media"
on storage.objects for update
using (bucket_id = 'portfolio-media' and public.is_admin())
with check (bucket_id = 'portfolio-media' and public.is_admin());

drop policy if exists "Admin delete portfolio media" on storage.objects;
create policy "Admin delete portfolio media"
on storage.objects for delete
using (bucket_id = 'portfolio-media' and public.is_admin());

-- 2. Seed initial draft + published rows safely (idempotent)
do $$
declare
  s text;
begin
  foreach s in array array['draft', 'published']
  loop
    insert into public.profiles (
      id, stage, full_name, brand_name, headline, institution, short_intro,
      focus_domains, portrait_image_url, about_blocks
    ) values (
      'primary',
      s,
      'Gowtham Gowda R.',
      'GOWTHAM.EXE',
      'B.E. Artificial Intelligence & Machine Learning',
      'Rajarajeswari College of Engineering (RRCE)',
      'Engineering student at Rajarajeswari College of Engineering (RRCE) exploring Artificial Intelligence, Machine Learning, and practical software development — learning by building real, maintainable systems from the ground up.',
      '["Artificial Intelligence", "Machine Learning", "Software Development"]'::jsonb,
      null,
      '[
        {"id":"education-bg","title":"Educational Background","content":"Pursuing a Bachelor of Engineering (B.E.) in Artificial Intelligence and Machine Learning at Rajarajeswari College of Engineering (RRCE), building core foundations in computer science, mathematics, and data-driven systems."},
        {"id":"interests","title":"Interests","content":"Passionate about understanding how machine learning models work under the hood, designing clean interactive software interfaces, and building tools that solve practical everyday problems."},
        {"id":"learning-journey","title":"Learning Journey","content":"Currently growing step by step from beginner programming fundamentals into full-stack web engineering and applied AI/ML workflows through hands-on experimentation and project building."},
        {"id":"career-direction","title":"Career Direction","content":"Aiming to grow into a thoughtful AI/ML and software developer capable of bridging machine learning research concepts with reliable, user-friendly production software."}
      ]'::jsonb
    )
    on conflict (id, stage) do nothing;

    insert into public.skills (id, stage, category, summary, items, sort_order) values
      ('languages', s, 'Programming Languages', 'Core languages used for academic coursework, AI/ML scripting, and web application development.', '["Python","TypeScript","JavaScript","C / Fundamentals","SQL"]'::jsonb, 1),
      ('ai-ml', s, 'AI & ML Technologies', 'Foundational Artificial Intelligence and Machine Learning concepts and workflows being explored.', '["Machine Learning Foundations","Data Preprocessing","NumPy / Pandas","Supervised Learning Concepts"]'::jsonb, 2),
      ('dev-tools', s, 'Development Tools', 'Daily engineering tools for version control, editing, UI styling, and application structure.', '["Next.js","React","Tailwind CSS","Git & GitHub","VS Code"]'::jsonb, 3),
      ('other-tech', s, 'Other Technical Skills', 'Supporting engineering practices for building responsive, accessible, and structured systems.', '["HTML5 Canvas","Responsive Web Design","REST API Basics","Database Modeling"]'::jsonb, 4)
    on conflict (id, stage) do nothing;

    insert into public.projects (
      id, stage, name, description, technologies, image_url, github_url, live_demo_url, status, is_placeholder, sort_order
    ) values
      ('foodbridge-ai', s, 'FoodBridge AI', 'Project placeholder for FoodBridge AI. Details, technologies, screenshots, repository link, live demo link, and verified status can be updated directly through the Admin Dashboard.', '["AI / ML","Editable Stack"]'::jsonb, null, null, null, 'Placeholder // Configurable', true, 1),
      ('amulya-companion', s, 'Amulya Companion', 'Project placeholder for Amulya Companion (amulya-companion). Add project summary, technology tags, preview image, GitHub URL, live URL, and current status via the Admin Dashboard.', '["Software / AI","Editable Stack"]'::jsonb, null, null, null, 'Placeholder // Configurable', true, 2)
    on conflict (id, stage) do nothing;

    insert into public.experience (
      id, stage, type, title, organization, period, description, is_placeholder, sort_order
    ) values
      ('exp-placeholder-1', s, 'Practical Experience', 'Student Engineering & Project Exploration', 'Independent & Academic Learning (RRCE)', 'Ongoing', 'Hands-on learning through academic labs, self-directed software projects, and foundational AI/ML experimentation. Internships, hackathons, and technical activities can be added directly from the Admin Dashboard.', true, 1)
    on conflict (id, stage) do nothing;

    insert into public.education (
      id, stage, degree, institution, period, details, highlights, sort_order
    ) values
      ('edu-rrce', s, 'B.E. Artificial Intelligence and Machine Learning', 'Rajarajeswari College of Engineering (RRCE)', 'Editable Timeline // Configure in Admin', 'Undergraduate engineering program focused on Artificial Intelligence, Machine Learning, algorithms, data structures, and software engineering fundamentals.', '["Artificial Intelligence & Machine Learning Track","Core Computer Science & Programming Foundations","All coursework, semester dates & scores editable via Admin CMS"]'::jsonb, 1)
    on conflict (id, stage) do nothing;

    insert into public.achievements (
      id, stage, category, title, issuer, date_label, description, credential_url, is_placeholder, sort_order
    ) values
      ('ach-placeholder-1', s, 'Milestone', 'Certificates, Awards & Milestones', 'Configurable via Admin Dashboard', 'Editable', 'Space reserved for verified certificates, hackathon recognitions, competition awards, and technical milestones as you earn and publish them.', null, true, 1)
    on conflict (id, stage) do nothing;

    insert into public.social_links (
      id, stage, platform, label, value, href, is_placeholder, sort_order
    ) values
      ('contact-email', s, 'Email', 'Email Address', 'Configure email in Admin Dashboard', null, true, 1),
      ('contact-github', s, 'GitHub', 'GitHub Profile', 'Configure GitHub URL in Admin Dashboard', null, true, 2),
      ('contact-linkedin', s, 'LinkedIn', 'LinkedIn Profile', 'Configure LinkedIn URL in Admin Dashboard', null, true, 3),
      ('contact-other', s, 'Other', 'Additional Social Profile', 'Optional profile configurable in Admin Dashboard', null, true, 4)
    on conflict (id, stage) do nothing;

    insert into public.website_settings (
      id, stage, sections, theme_config, animation_config
    ) values (
      'default',
      s,
      '[
        {"id":"home","label":"Home","visible":true,"order":1},
        {"id":"about","label":"About","visible":true,"order":2},
        {"id":"skills","label":"Skills","visible":true,"order":3},
        {"id":"projects","label":"Projects","visible":true,"order":4},
        {"id":"experience","label":"Experience","visible":true,"order":5},
        {"id":"education","label":"Education","visible":true,"order":6},
        {"id":"achievements","label":"Achievements","visible":true,"order":7},
        {"id":"contact","label":"Contact","visible":true,"order":8}
      ]'::jsonb,
      '{"primaryColor":"#00ff88","secondaryColor":"#00e5ff","sectionSpacing":"5.5rem","fontPreset":"space-grotesk"}'::jsonb,
      '{"enabled":true,"intensity":1,"speed":1,"particleDensity":"medium","features":{"scrollReveals":true,"particles":true,"cursorGlow":true,"floatingElements":true,"parallax":true,"fluidGradients":true}}'::jsonb
    )
    on conflict (id, stage) do nothing;

    insert into public.published_content (stage, version, published_at)
    values (s, 1, case when s = 'published' then now() else null end)
    on conflict (stage) do nothing;
  end loop;
end $$;
