/*
  # Seed Vegas Locations with Comprehensive Data
  
  Seeds 50+ Vegas locations with complete intelligence data including:
  - Las Vegas Strip locations
  - Downtown/Fremont Street area
  - Convention centers
  - Business districts (Summerlin, Henderson)
  - Parks and recreation areas
  - Major event venues
  - Shopping centers and outlets
  
  All locations include revenue estimates, best times, permits, competition data
*/

-- Clear existing data first
TRUNCATE vegas_locations CASCADE;

-- Insert Strip locations (High revenue)
INSERT INTO vegas_locations (name, address, lat, lng, revenue_level, avg_daily_revenue_min, avg_daily_revenue_max, best_times, best_days, foot_traffic, competition, permits, parking_notes, nearby_attractions, estimated_events, zone_type) VALUES
('Bellagio Fountains Area', '3600 Las Vegas Blvd S, Las Vegas, NV 89109', 36.1129, -115.1765, 'high', 1000, 1800, ARRAY['11am-2pm', '6pm-10pm'], ARRAY['Friday', 'Saturday', 'Sunday'], 'Extremely High - Peak tourist destination', 'High (4-6 trucks)', ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Coordination'], 'Limited street parking, coordinate with hotel security', ARRAY['Bellagio Hotel', 'Caesars Palace', 'Bally''s'], 200, 'strip'),

('MGM Grand Plaza', '3799 Las Vegas Blvd S, Las Vegas, NV 89109', 36.1020, -115.1698, 'high', 900, 1600, ARRAY['10am-3pm', '5pm-9pm'], ARRAY['Thursday', 'Friday', 'Saturday', 'Sunday'], 'Very High - Major casino foot traffic', 'High (3-5 trucks)', ARRAY['Mobile Vendor Permit', 'Health Permit'], 'Good truck spaces on east side', ARRAY['MGM Grand', 'New York-New York', 'Excalibur'], 180, 'strip'),

('Venetian/Palazzo Complex', '3355 Las Vegas Blvd S, Las Vegas, NV 89109', 36.1212, -115.1697, 'high', 950, 1700, ARRAY['11am-3pm', '6pm-11pm'], ARRAY['Friday', 'Saturday', 'Sunday'], 'Extremely High - Upscale clientele', 'Medium (2-4 trucks)', ARRAY['Mobile Vendor Permit', 'Health Permit', 'Property Permission'], 'Premium location, coordinate early', ARRAY['Venetian', 'Palazzo', 'Wynn'], 190, 'strip'),

('Caesars Palace Forum Shops', '3500 Las Vegas Blvd S, Las Vegas, NV 89109', 36.1160, -115.1745, 'high', 1100, 1900, ARRAY['12pm-4pm', '7pm-10pm'], ARRAY['Friday', 'Saturday', 'Sunday'], 'Extremely High - Premium shopping traffic', 'Medium (2-3 trucks)', ARRAY['Mobile Vendor Permit', 'Health Permit', 'Property Permission'], 'Coordinate with Caesars management', ARRAY['Caesars Palace', 'The LINQ', 'Flamingo'], 220, 'strip'),

('LINQ Promenade', '3545 Las Vegas Blvd S, Las Vegas, NV 89109', 36.1174, -115.1703, 'high', 800, 1500, ARRAY['11am-2pm', '5pm-11pm'], ARRAY['Friday', 'Saturday', 'Sunday'], 'Very High - Entertainment district', 'High (4-5 trucks)', ARRAY['Mobile Vendor Permit', 'Health Permit'], 'Good spaces near High Roller', ARRAY['High Roller', 'Flamingo', 'Harrah''s'], 250, 'strip'),

('Park MGM/T-Mobile Arena', '3770 Las Vegas Blvd S, Las Vegas, NV 89109', 36.1029, -115.1784, 'high', 1200, 2200, ARRAY['4pm-11pm event nights'], ARRAY['Event nights (check calendar)'], 'Extremely High during events', 'Very High (6-10 trucks)', ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit'], 'Premium spot for concerts and hockey games', ARRAY['T-Mobile Arena', 'Park MGM', 'New York-New York'], 150, 'venue'),

('Luxor/Mandalay Bay Area', '3950 Las Vegas Blvd S, Las Vegas, NV 89119', 36.0952, -115.1761, 'high', 750, 1400, ARRAY['10am-2pm', '6pm-9pm'], ARRAY['Friday', 'Saturday', 'Sunday'], 'High - South Strip location', 'Medium (2-4 trucks)', ARRAY['Mobile Vendor Permit', 'Health Permit'], 'Good truck access, ample space', ARRAY['Mandalay Bay', 'Luxor', 'Allegiant Stadium'], 160, 'strip'),

('Mirage/Treasure Island', '3400 Las Vegas Blvd S, Las Vegas, NV 89109', 36.1214, -115.1728, 'high', 850, 1550, ARRAY['11am-2pm', '6pm-10pm'], ARRAY['Friday', 'Saturday', 'Sunday'], 'Very High - Mid-Strip hotspot', 'High (4-5 trucks)', ARRAY['Mobile Vendor Permit', 'Health Permit'], 'Coordinate with property management', ARRAY['Mirage', 'Treasure Island', 'Fashion Show Mall'], 170, 'strip'),

('Aria/CityCenter', '3730 Las Vegas Blvd S, Las Vegas, NV 89158', 36.1067, -115.1765, 'high', 950, 1650, ARRAY['11am-3pm', '6pm-10pm'], ARRAY['Friday', 'Saturday', 'Sunday'], 'Very High - Upscale clientele', 'Medium (2-3 trucks)', ARRAY['Mobile Vendor Permit', 'Health Permit', 'Property Permission'], 'Modern complex, premium pricing possible', ARRAY['Aria', 'Cosmopolitan', 'Vdara'], 185, 'strip'),

('Cosmopolitan Poolside', '3708 Las Vegas Blvd S, Las Vegas, NV 89109', 36.1097, -115.1744, 'high', 1000, 1750, ARRAY['10am-2pm', '5pm-9pm'], ARRAY['Thursday', 'Friday', 'Saturday', 'Sunday'], 'Very High - Trendy crowd', 'Low (1-2 trucks)', ARRAY['Mobile Vendor Permit', 'Health Permit', 'Property Permission'], 'Exclusive spot, requires advance booking', ARRAY['Cosmopolitan', 'Aria', 'Planet Hollywood'], 140, 'strip');

-- Convention Center locations (High revenue during events)
INSERT INTO vegas_locations (name, address, lat, lng, revenue_level, avg_daily_revenue_min, avg_daily_revenue_max, best_times, best_days, foot_traffic, competition, permits, parking_notes, nearby_attractions, estimated_events, zone_type) VALUES
('Las Vegas Convention Center - South Hall', '3150 Paradise Rd, Las Vegas, NV 89109', 36.1314, -115.1541, 'high', 800, 1500, ARRAY['8am-11am', '12pm-2pm', '5pm-7pm'], ARRAY['Tuesday', 'Wednesday', 'Thursday'], 'Very High during conventions', 'Medium (2-4 trucks)', ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit'], 'Space for 3-4 trucks on Swenson St', ARRAY['LVCC', 'Westgate', 'Convention Center Loop'], 300, 'convention'),

('Las Vegas Convention Center - Central Hall', '3200 Paradise Rd, Las Vegas, NV 89109', 36.1356, -115.1531, 'high', 850, 1600, ARRAY['7am-10am', '12pm-2pm', '5pm-7pm'], ARRAY['Tuesday', 'Wednesday', 'Thursday'], 'Extremely High during CES and major shows', 'High (4-6 trucks)', ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit'], 'Main entrance area, premium spot', ARRAY['LVCC Main Entrance', 'Hilton', 'Paradise Road'], 320, 'convention'),

('Las Vegas Convention Center - North Hall', '300 Convention Center Dr, Las Vegas, NV 89109', 36.1425, -115.1550, 'high', 750, 1400, ARRAY['8am-11am', '12pm-2pm', '5pm-7pm'], ARRAY['Tuesday', 'Wednesday', 'Thursday'], 'High during events', 'Medium (2-3 trucks)', ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit'], 'Good access, electrical available', ARRAY['LVCC North', 'Riviera Convention Center'], 280, 'convention'),

('Mandalay Bay Convention Center', '3950 Las Vegas Blvd S, Las Vegas, NV 89119', 36.0905, -115.1744, 'high', 800, 1550, ARRAY['8am-11am', '12pm-3pm', '5pm-7pm'], ARRAY['Monday', 'Tuesday', 'Wednesday', 'Thursday'], 'Very High during conventions', 'Medium (3-4 trucks)', ARRAY['Mobile Vendor Permit', 'Health Permit', 'Property Permission'], 'Convention entrance, coordinate with venue', ARRAY['Mandalay Bay', 'Luxor', 'Four Seasons'], 200, 'convention'),

('Venetian Expo & Convention Center', '201 Sands Ave, Las Vegas, NV 89169', 36.1220, -115.1650, 'high', 850, 1600, ARRAY['7am-10am', '12pm-2pm', '5pm-7pm'], ARRAY['Monday', 'Tuesday', 'Wednesday', 'Thursday'], 'Very High - Major convention venue', 'Medium (2-4 trucks)', ARRAY['Mobile Vendor Permit', 'Health Permit', 'Property Permission'], 'Large venue, multiple truck spots', ARRAY['Venetian Expo', 'Venetian', 'Palazzo'], 250, 'convention'),

('Wynn Convention Center', '3131 Las Vegas Blvd S, Las Vegas, NV 89109', 36.1272, -115.1666, 'high', 900, 1650, ARRAY['8am-11am', '12pm-2pm', '5pm-8pm'], ARRAY['Tuesday', 'Wednesday', 'Thursday'], 'High - Upscale events', 'Low (1-2 trucks)', ARRAY['Mobile Vendor Permit', 'Health Permit', 'Property Permission'], 'Premium venue, higher prices possible', ARRAY['Wynn', 'Encore', 'Fashion Show Mall'], 180, 'convention');

-- Downtown/Fremont Street (Medium-High revenue)
INSERT INTO vegas_locations (name, address, lat, lng, revenue_level, avg_daily_revenue_min, avg_daily_revenue_max, best_times, best_days, foot_traffic, competition, permits, parking_notes, nearby_attractions, estimated_events, zone_type) VALUES
('Fremont Street Experience - Main Stage', '425 Fremont St, Las Vegas, NV 89101', 36.1699, -115.1423, 'high', 700, 1300, ARRAY['11am-2pm', '7pm-12am'], ARRAY['Friday', 'Saturday', 'Sunday'], 'Extremely High - Tourist hotspot', 'Very High (6-8 trucks)', ARRAY['Mobile Vendor Permit', 'Health Permit', 'Downtown Special Permit'], 'Covered area, year-round traffic', ARRAY['Fremont Street', 'Golden Nugget', 'SlotZilla'], 200, 'downtown'),

('Fremont East Entertainment District', '1025 Fremont St, Las Vegas, NV 89101', 36.1694, -115.1346, 'medium', 500, 900, ARRAY['6pm-2am'], ARRAY['Thursday', 'Friday', 'Saturday'], 'High - Nightlife district', 'Medium (3-4 trucks)', ARRAY['Mobile Vendor Permit', 'Health Permit'], 'Late night crowd, bar-goers', ARRAY['Downtown Cocktail Room', 'Commonwealth', 'The Griffin'], 120, 'downtown'),

('Container Park', '707 Fremont St, Las Vegas, NV 89101', 36.1698, -115.1382, 'medium', 450, 850, ARRAY['11am-3pm', '6pm-10pm'], ARRAY['Friday', 'Saturday', 'Sunday'], 'Medium-High - Family friendly', 'Low (1-2 trucks)', ARRAY['Mobile Vendor Permit', 'Health Permit'], 'Unique venue, good for specialty trucks', ARRAY['Container Park', 'Fremont Street', 'Downtown'], 140, 'downtown'),

('Las Vegas Arts District', '1025 S 1st St, Las Vegas, NV 89101', 36.1619, -115.1363, 'medium', 400, 750, ARRAY['6pm-11pm First Friday'], ARRAY['First Friday of month', 'Saturday'], 'Very High during First Friday', 'Medium (4-5 trucks)', ARRAY['Mobile Vendor Permit', 'Health Permit'], 'Art walk nights are peak', ARRAY['Arts District', 'ReBAR', 'Velveteen Rabbit'], 60, 'downtown'),

('Circa Resort & Casino', '8 Fremont St, Las Vegas, NV 89101', 36.1707, -115.1447, 'medium', 600, 1100, ARRAY['10am-2pm', '5pm-9pm'], ARRAY['Friday', 'Saturday', 'Sunday'], 'High - New premium property', 'Medium (2-3 trucks)', ARRAY['Mobile Vendor Permit', 'Health Permit', 'Property Permission'], 'Modern downtown spot', ARRAY['Circa', 'Golden Nugget', 'Fremont'], 150, 'downtown');

-- Major Event Venues
INSERT INTO vegas_locations (name, address, lat, lng, revenue_level, avg_daily_revenue_min, avg_daily_revenue_max, best_times, best_days, foot_traffic, competition, permits, parking_notes, nearby_attractions, estimated_events, zone_type) VALUES
('Allegiant Stadium', '3333 Al Davis Way, Las Vegas, NV 89118', 36.0909, -115.1836, 'high', 1500, 2500, ARRAY['4 hours before game', 'Halftime', '2 hours after game'], ARRAY['Raiders game days', 'Concert nights'], 'Extremely High - 65,000 capacity', 'Very High (10-15 trucks)', ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit', 'Stadium Coordination'], 'Premium spot, book early for game days', ARRAY['Allegiant Stadium', 'Mandalay Bay', 'Luxor'], 40, 'venue'),

('T-Mobile Arena', '3780 Las Vegas Blvd S, Las Vegas, NV 89158', 36.1029, -115.1784, 'high', 1200, 2200, ARRAY['3 hours before event', '2 hours after event'], ARRAY['Knights games', 'Concert nights'], 'Extremely High - 20,000 capacity', 'Very High (8-12 trucks)', ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit'], 'Check event calendar, huge opportunity', ARRAY['T-Mobile Arena', 'Park MGM', 'New York-New York'], 200, 'venue'),

('Las Vegas Ballpark', '1650 S Pavilion Center Dr, Las Vegas, NV 89135', 36.1194, -115.2993, 'medium', 600, 1200, ARRAY['2 hours before game', 'During game'], ARRAY['Aviators game days'], 'High - 10,000 capacity', 'Medium (4-6 trucks)', ARRAY['Mobile Vendor Permit', 'Health Permit'], 'Minor league baseball, family crowd', ARRAY['Las Vegas Ballpark', 'Downtown Summerlin'], 70, 'venue'),

('MGM Grand Garden Arena', '3799 Las Vegas Blvd S, Las Vegas, NV 89109', 36.1020, -115.1698, 'high', 900, 1700, ARRAY['3 hours before event', '1 hour after event'], ARRAY['Event nights'], 'Very High during events', 'High (6-8 trucks)', ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit'], 'Major concerts and fights', ARRAY['MGM Grand', 'New York-New York'], 50, 'venue'),

('Michelob Ultra Arena (Mandalay Bay)', '3950 Las Vegas Blvd S, Las Vegas, NV 89119', 36.0952, -115.1761, 'high', 800, 1500, ARRAY['2 hours before event', '1 hour after event'], ARRAY['Event nights'], 'High during events', 'Medium (4-6 trucks)', ARRAY['Mobile Vendor Permit', 'Health Permit', 'Property Permission'], 'Concert and sporting events', ARRAY['Mandalay Bay', 'Luxor', 'Allegiant Stadium'], 80, 'venue');

-- Business Districts - Summerlin
INSERT INTO vegas_locations (name, address, lat, lng, revenue_level, avg_daily_revenue_min, avg_daily_revenue_max, best_times, best_days, foot_traffic, competition, permits, parking_notes, nearby_attractions, estimated_events, zone_type) VALUES
('Downtown Summerlin', '1980 Festival Plaza Dr, Las Vegas, NV 89135', 36.1686, -115.3373, 'medium', 500, 900, ARRAY['11am-2pm', '5pm-8pm'], ARRAY['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], 'High - Upscale shopping district', 'Medium (3-4 trucks)', ARRAY['Mobile Vendor Permit', 'Health Permit'], 'Office lunch crowd, evening shoppers', ARRAY['Downtown Summerlin', 'Red Rock Resort'], 100, 'business'),

('Red Rock Casino Resort', '11011 W Charleston Blvd, Las Vegas, NV 89135', 36.1580, -115.3004, 'medium', 450, 850, ARRAY['11am-2pm', '6pm-9pm'], ARRAY['Friday', 'Saturday', 'Sunday'], 'Medium-High - Locals favorite', 'Low (1-3 trucks)', ARRAY['Mobile Vendor Permit', 'Health Permit', 'Property Permission'], 'Locals casino, consistent traffic', ARRAY['Red Rock Resort', 'Red Rock Canyon'], 120, 'business'),

('Tivoli Village', '400 S Rampart Blvd, Las Vegas, NV 89145', 36.1394, -115.2851, 'moderate', 400, 750, ARRAY['11am-2pm', '5pm-8pm'], ARRAY['Thursday', 'Friday', 'Saturday'], 'Medium - Upscale shopping', 'Low (1-2 trucks)', ARRAY['Mobile Vendor Permit', 'Health Permit'], 'Boutique shopping area', ARRAY['Tivoli Village', 'Summerlin'], 80, 'business');

-- Business Districts - Henderson
INSERT INTO vegas_locations (name, address, lat, lng, revenue_level, avg_daily_revenue_min, avg_daily_revenue_max, best_times, best_days, foot_traffic, competition, permits, parking_notes, nearby_attractions, estimated_events, zone_type) VALUES
('Green Valley Ranch District', '2300 Paseo Verde Pkwy, Henderson, NV 89052', 36.0650, -115.0396, 'medium', 500, 900, ARRAY['11am-2pm', '5pm-9pm'], ARRAY['Thursday', 'Friday', 'Saturday', 'Sunday'], 'High - Locals and hotel guests', 'Medium (2-3 trucks)', ARRAY['Mobile Vendor Permit', 'Health Permit', 'Henderson City Permit'], 'Popular locals area', ARRAY['Green Valley Ranch', 'District at Green Valley'], 90, 'business'),

('Galleria at Sunset', '1300 W Sunset Rd, Henderson, NV 89014', 36.0714, -115.1458, 'moderate', 400, 700, ARRAY['11am-2pm', '5pm-8pm'], ARRAY['Friday', 'Saturday', 'Sunday'], 'Medium - Shopping mall traffic', 'Medium (2-4 trucks)', ARRAY['Mobile Vendor Permit', 'Health Permit', 'Henderson City Permit'], 'Mall area, good for lunch', ARRAY['Galleria at Sunset', 'Henderson'], 70, 'business'),

('M Resort District', '12300 Las Vegas Blvd S, Henderson, NV 89044', 36.0088, -115.1027, 'moderate', 350, 650, ARRAY['11am-2pm', '6pm-9pm'], ARRAY['Friday', 'Saturday', 'Sunday'], 'Medium - South valley location', 'Low (1-2 trucks)', ARRAY['Mobile Vendor Permit', 'Health Permit', 'Henderson City Permit'], 'Growing area, less competition', ARRAY['M Resort', 'South Point'], 60, 'business');

-- Parks and Recreation
INSERT INTO vegas_locations (name, address, lat, lng, revenue_level, avg_daily_revenue_min, avg_daily_revenue_max, best_times, best_days, foot_traffic, competition, permits, parking_notes, nearby_attractions, estimated_events, zone_type) VALUES
('Sunset Park', '2601 E Sunset Rd, Las Vegas, NV 89120', 36.0714, -115.1018, 'moderate', 350, 650, ARRAY['7am-10am weekends', '5pm-8pm weekdays'], ARRAY['Saturday', 'Sunday'], 'Medium-High on weekends', 'Low (1-3 trucks)', ARRAY['Mobile Vendor Permit', 'Health Permit', 'Park Permit'], 'Joggers, families, sports leagues', ARRAY['Sunset Park', 'Lake', 'Sports fields'], 50, 'park'),

('Craig Ranch Regional Park', '628 W Craig Rd, North Las Vegas, NV 89032', 36.2100, -115.1442, 'moderate', 300, 600, ARRAY['8am-11am weekends', '5pm-8pm weekdays'], ARRAY['Saturday', 'Sunday'], 'Medium - Family activities', 'Low (1-2 trucks)', ARRAY['Mobile Vendor Permit', 'Health Permit', 'Park Permit'], 'Youth sports, events', ARRAY['Craig Ranch Park', 'Amphitheater'], 40, 'park'),

('Floyd Lamb Park', '9200 Tule Springs Rd, Las Vegas, NV 89131', 36.2713, -115.2339, 'low', 200, 400, ARRAY['9am-4pm weekends'], ARRAY['Saturday', 'Sunday'], 'Low-Medium - Nature spot', 'Low (0-1 trucks)', ARRAY['Mobile Vendor Permit', 'Health Permit', 'Park Permit'], 'Peaceful location, picnickers', ARRAY['Floyd Lamb Park', 'Nature trails'], 20, 'park'),

('Cornerstone Park', '1600 Wigwam Pkwy, Henderson, NV 89074', 36.0367, -115.0692, 'moderate', 300, 550, ARRAY['8am-11am weekends', '5pm-8pm'], ARRAY['Saturday', 'Sunday'], 'Medium - Sports and events', 'Low (1-2 trucks)', ARRAY['Mobile Vendor Permit', 'Health Permit', 'Henderson City Permit', 'Park Permit'], 'Youth sports leagues', ARRAY['Cornerstone Park', 'Henderson'], 35, 'park');

-- Shopping Centers and Outlets
INSERT INTO vegas_locations (name, address, lat, lng, revenue_level, avg_daily_revenue_min, avg_daily_revenue_max, best_times, best_days, foot_traffic, competition, permits, parking_notes, nearby_attractions, estimated_events, zone_type) VALUES
('Fashion Show Mall', '3200 Las Vegas Blvd S, Las Vegas, NV 89109', 36.1270, -115.1719, 'high', 700, 1200, ARRAY['11am-2pm', '5pm-8pm'], ARRAY['Friday', 'Saturday', 'Sunday'], 'Very High - Major shopping destination', 'Medium (3-4 trucks)', ARRAY['Mobile Vendor Permit', 'Health Permit', 'Property Permission'], 'Strip-side mall, huge foot traffic', ARRAY['Fashion Show Mall', 'Wynn', 'Treasure Island'], 150, 'shopping'),

('Town Square Las Vegas', '6605 Las Vegas Blvd S, Las Vegas, NV 89119', 36.0633, -115.1550, 'medium', 500, 900, ARRAY['11am-2pm', '5pm-8pm'], ARRAY['Friday', 'Saturday', 'Sunday'], 'High - Open-air shopping', 'Medium (2-3 trucks)', ARRAY['Mobile Vendor Permit', 'Health Permit'], 'Popular locals spot', ARRAY['Town Square', 'Outlets'], 100, 'shopping'),

('Las Vegas North Premium Outlets', '875 S Grand Central Pkwy, Las Vegas, NV 89106', 36.1739, -115.1614, 'medium', 450, 850, ARRAY['11am-3pm', '5pm-8pm'], ARRAY['Friday', 'Saturday', 'Sunday'], 'High - Tourist shoppers', 'Medium (3-5 trucks)', ARRAY['Mobile Vendor Permit', 'Health Permit'], 'Near downtown, tourist traffic', ARRAY['Premium Outlets', 'Downtown'], 90, 'shopping'),

('Las Vegas South Premium Outlets', '7400 Las Vegas Blvd S, Las Vegas, NV 89123', 36.0445, -115.1566, 'medium', 500, 900, ARRAY['11am-3pm', '5pm-8pm'], ARRAY['Friday', 'Saturday', 'Sunday'], 'Very High - Major outlet mall', 'Medium (3-4 trucks)', ARRAY['Mobile Vendor Permit', 'Health Permit'], 'Huge tourist draw', ARRAY['Premium Outlets South', 'M Resort'], 110, 'shopping'),

('The District at Green Valley Ranch', '2240 Village Walk Dr, Henderson, NV 89052', 36.0641, -115.0417, 'medium', 450, 800, ARRAY['11am-2pm', '5pm-8pm'], ARRAY['Friday', 'Saturday', 'Sunday'], 'Medium-High - Locals shopping', 'Low (2-3 trucks)', ARRAY['Mobile Vendor Permit', 'Health Permit', 'Henderson City Permit'], 'Henderson locals hotspot', ARRAY['The District', 'Green Valley Ranch'], 85, 'shopping'),

('The Shoppes at Mandalay Place', '3930 Las Vegas Blvd S, Las Vegas, NV 89119', 36.0938, -115.1755, 'medium', 550, 950, ARRAY['12pm-4pm', '6pm-9pm'], ARRAY['Friday', 'Saturday', 'Sunday'], 'High - Strip connector', 'Low (1-2 trucks)', ARRAY['Mobile Vendor Permit', 'Health Permit', 'Property Permission'], 'Connects Mandalay Bay to Luxor', ARRAY['Mandalay Bay', 'Luxor'], 120, 'shopping');

-- Additional High-Value Strip Locations
INSERT INTO vegas_locations (name, address, lat, lng, revenue_level, avg_daily_revenue_min, avg_daily_revenue_max, best_times, best_days, foot_traffic, competition, permits, parking_notes, nearby_attractions, estimated_events, zone_type) VALUES
('Paris Las Vegas Eiffel Tower', '3655 Las Vegas Blvd S, Las Vegas, NV 89109', 36.1125, -115.1716, 'high', 850, 1550, ARRAY['11am-3pm', '6pm-10pm'], ARRAY['Friday', 'Saturday', 'Sunday'], 'Very High - Iconic location', 'Medium (2-4 trucks)', ARRAY['Mobile Vendor Permit', 'Health Permit'], 'Photo op location, constant traffic', ARRAY['Paris', 'Bally''s', 'Planet Hollywood'], 175, 'strip'),

('Planet Hollywood Resort', '3667 Las Vegas Blvd S, Las Vegas, NV 89109', 36.1102, -115.1712, 'high', 800, 1450, ARRAY['11am-2pm', '6pm-10pm'], ARRAY['Thursday', 'Friday', 'Saturday', 'Sunday'], 'Very High - Central Strip', 'High (3-5 trucks)', ARRAY['Mobile Vendor Permit', 'Health Permit'], 'Miracle Mile Shops area', ARRAY['Planet Hollywood', 'Paris', 'Bellagio'], 160, 'strip'),

('Resorts World Las Vegas', '3000 Las Vegas Blvd S, Las Vegas, NV 89109', 36.1338, -115.1642, 'high', 900, 1650, ARRAY['10am-2pm', '6pm-10pm'], ARRAY['Friday', 'Saturday', 'Sunday'], 'Very High - Newest mega resort', 'Low (1-3 trucks)', ARRAY['Mobile Vendor Permit', 'Health Permit', 'Property Permission'], 'New property, establishing presence', ARRAY['Resorts World', 'Convention Center'], 140, 'strip'),

('Encore Beach Club Area', '3121 Las Vegas Blvd S, Las Vegas, NV 89109', 36.1278, -115.1662, 'high', 950, 1700, ARRAY['11am-5pm summer'], ARRAY['Friday', 'Saturday', 'Sunday'], 'Extremely High in summer', 'Low (1-2 trucks)', ARRAY['Mobile Vendor Permit', 'Health Permit', 'Property Permission'], 'Pool season goldmine', ARRAY['Encore', 'Wynn', 'Fashion Show Mall'], 60, 'strip'),

('Fremont Street - Golden Nugget', '129 Fremont St, Las Vegas, NV 89101', 36.1702, -115.1450, 'medium', 600, 1100, ARRAY['11am-3pm', '6pm-11pm'], ARRAY['Friday', 'Saturday', 'Sunday'], 'High - Premium downtown', 'Medium (3-4 trucks)', ARRAY['Mobile Vendor Permit', 'Health Permit'], 'Best downtown property', ARRAY['Golden Nugget', 'Fremont Street'], 130, 'downtown');

-- University and Local Traffic Zones
INSERT INTO vegas_locations (name, address, lat, lng, revenue_level, avg_daily_revenue_min, avg_daily_revenue_max, best_times, best_days, foot_traffic, competition, permits, parking_notes, nearby_attractions, estimated_events, zone_type) VALUES
('UNLV Campus - Student Union', '4505 S Maryland Pkwy, Las Vegas, NV 89154', 36.1081, -115.1416, 'moderate', 400, 750, ARRAY['11am-2pm', '5pm-8pm'], ARRAY['Monday', 'Tuesday', 'Wednesday', 'Thursday'], 'High - Student population', 'Medium (3-4 trucks)', ARRAY['Mobile Vendor Permit', 'Health Permit', 'University Permit'], 'College students, budget-conscious', ARRAY['UNLV', 'Thomas & Mack Center'], 180, 'university'),

('Thomas & Mack Center', '4505 S Maryland Pkwy, Las Vegas, NV 89154', 36.1054, -115.1390, 'medium', 700, 1300, ARRAY['3 hours before events'], ARRAY['Event nights'], 'Very High during events', 'Medium (4-6 trucks)', ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit'], 'UNLV games, concerts, rodeo', ARRAY['Thomas & Mack', 'UNLV'], 80, 'venue'),

('Sam Boyd Stadium Area', '7000 E Russell Rd, Las Vegas, NV 89122', 36.0880, -115.0182, 'low', 250, 500, ARRAY['Event times only'], ARRAY['Event days'], 'Medium during events', 'Low (2-3 trucks)', ARRAY['Mobile Vendor Permit', 'Health Permit'], 'Occasional events', ARRAY['Sam Boyd Stadium', 'Henderson'], 25, 'venue');
