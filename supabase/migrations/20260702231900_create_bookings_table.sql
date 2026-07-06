-- Drop existing bookings table if it exists
DROP TABLE IF EXISTS bookings CASCADE;

-- Create the new independent bookings table exactly as described
CREATE TABLE bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    full_name TEXT NOT NULL,
    mobile_number VARCHAR(15) NOT NULL,
    email TEXT,

    sharing_type TEXT NOT NULL,

    preferred_move_in_date DATE NOT NULL,

    expected_stay_duration INTEGER NOT NULL
        CHECK (expected_stay_duration IN (3,6,9,12)),

    message TEXT,

    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Grant select, insert, delete permissions to anon and authenticated
GRANT ALL ON TABLE public.bookings TO anon, authenticated, service_role;

-- Enable RLS
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

-- Create RLS Policy to allow anyone to insert a booking inquiry
DROP POLICY IF EXISTS bookings_public_insert ON public.bookings;
CREATE POLICY bookings_public_insert ON public.bookings
    FOR INSERT
    TO anon, authenticated
    WITH CHECK (true);

-- Create RLS Policy to allow authenticated/admins to select/delete bookings
DROP POLICY IF EXISTS bookings_admin_all ON public.bookings;
CREATE POLICY bookings_admin_all ON public.bookings
    FOR ALL
    TO authenticated
    USING (true)
    WITH CHECK (true);
