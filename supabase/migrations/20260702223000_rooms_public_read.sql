-- StayNest PG Migration: Allow public/anonymous read access to rooms for category availability lists
--
-- Rationale: The home page needs to display the real number of vacant beds and occupied beds
-- for each room type. Under RLS, unauthenticated users would get empty results from the rooms
-- table, falling back to placeholder/default values. This migration grants public select access
-- and creates an RLS policy for anonymous select on all rooms.

-- 1. Grant SELECT privilege on public.rooms table to anon and authenticated roles
GRANT SELECT ON TABLE public.rooms TO anon, authenticated;

-- 2. Create RLS Select Policy for public.rooms (uses TRUE to avoid column schema discrepancies)
DROP POLICY IF EXISTS rooms_public_select ON public.rooms;
CREATE POLICY rooms_public_select ON public.rooms
    FOR SELECT
    TO anon, authenticated
    USING (true);
