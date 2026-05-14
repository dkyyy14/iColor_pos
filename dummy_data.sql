-- Hapus data lama (opsional, hati-hati jika ada data penting)
-- DELETE FROM invoices;
-- DELETE FROM transactions;
-- DELETE FROM services;
-- DELETE FROM customers;

-- Insert Data Customers
INSERT INTO customers (id, name, phone, address, created_at) VALUES 
('11111111-1111-1111-1111-111111111111', 'Budi Santoso', '081234567890', 'Jl. Merdeka No. 1, Jakarta', NOW() - INTERVAL '5 days'),
('22222222-2222-2222-2222-222222222222', 'Siti Aminah', '089876543210', 'Jl. Sudirman No. 45, Bandung', NOW() - INTERVAL '4 days'),
('33333333-3333-3333-3333-333333333333', 'Andi Pratama', '085678901234', 'Jl. Gatot Subroto No. 8, Surabaya', NOW() - INTERVAL '3 days'),
('44444444-4444-4444-4444-444444444444', 'Rina Marlina', '081112223334', 'Jl. Ahmad Yani No. 12, Semarang', NOW() - INTERVAL '2 days'),
('55555555-5555-5555-5555-555555555555', 'Dedi Kusuma', '082233445566', 'Jl. Pemuda No. 99, Medan', NOW() - INTERVAL '1 days');

-- Insert Data Services
INSERT INTO services (id, customer_id, device_type, device_model, serial_number, complaint, technician_note, status, estimated_price, final_price, created_at) VALUES 
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '11111111-1111-1111-1111-111111111111', 'iPhone', 'iPhone 13 Pro', 'SN12345678', 'Layar retak dan sentuhan tidak responsif', 'LCD perlu diganti original', 'Selesai', 3500000, 3500000, NOW() - INTERVAL '5 days'),
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '22222222-2222-2222-2222-222222222222', 'MacBook', 'MacBook Air M1 2020', 'C02ABCDEFGH', 'Baterai cepat habis (Service Recommended)', 'Baterai cycle count sudah 1000+', 'Dalam Perbaikan', 1800000, NULL, NOW() - INTERVAL '4 days'),
('cccccccc-cccc-cccc-cccc-cccccccccccc', '33333333-3333-3333-3333-333333333333', 'iPad', 'iPad Pro 11-inch (3rd gen)', 'DMP1234567', 'Mati total, tidak bisa di-charge', 'IC Power rusak, sedang dipesan', 'Menunggu Sparepart', 2500000, NULL, NOW() - INTERVAL '3 days'),
('dddddddd-dddd-dddd-dddd-dddddddddddd', '44444444-4444-4444-4444-444444444444', 'iPhone', 'iPhone 11', 'F17QWERTYU', 'Face ID tidak berfungsi', 'Kamera TrueDepth bermasalah, perlu kalibrasi', 'Dicek', 800000, NULL, NOW() - INTERVAL '2 days'),
('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', '55555555-5555-5555-5555-555555555555', 'Apple Watch', 'Apple Watch Series 7', 'G99ZXCVBNM', 'Kaca pecah tapi layar sentuh normal', 'Hanya ganti kaca depan (glass only)', 'Menunggu', 1200000, NULL, NOW() - INTERVAL '1 days'),
('ffffffff-ffff-ffff-ffff-ffffffffffff', '11111111-1111-1111-1111-111111111111', 'MacBook', 'MacBook Pro 14 M2', 'M2PRO12345', 'Keyboard berdebu dan beberapa tuts keras', 'Pembersihan total', 'Sudah Diambil', 500000, 500000, NOW() - INTERVAL '6 days');

-- Insert Data Transactions
INSERT INTO transactions (id, service_id, customer_id, payment_method, total_amount, paid_amount, change_amount, payment_status, transaction_date) VALUES 
('10101010-1010-1010-1010-101010101010', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '11111111-1111-1111-1111-111111111111', 'Transfer', 3500000, 3500000, 0, 'Lunas', NOW() - INTERVAL '1 days'),
('20202020-2020-2020-2020-202020202020', 'ffffffff-ffff-ffff-ffff-ffffffffffff', '11111111-1111-1111-1111-111111111111', 'Cash', 500000, 500000, 0, 'Lunas', NOW() - INTERVAL '5 days'),
('30303030-3030-3030-3030-303030303030', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '22222222-2222-2222-2222-222222222222', 'Transfer', 1800000, 500000, 0, 'DP', NOW() - INTERVAL '4 days');

-- Insert Data Invoices
INSERT INTO invoices (id, transaction_id, invoice_number, invoice_date) VALUES 
('99999999-9999-9999-9999-999999999991', '10101010-1010-1010-1010-101010101010', 'INV-20231010-0001', NOW() - INTERVAL '1 days'),
('99999999-9999-9999-9999-999999999992', '20202020-2020-2020-2020-202020202020', 'INV-20231006-0002', NOW() - INTERVAL '5 days'),
('99999999-9999-9999-9999-999999999993', '30303030-3030-3030-3030-303030303030', 'INV-20231007-0003', NOW() - INTERVAL '4 days');
