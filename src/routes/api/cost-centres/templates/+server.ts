import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import type { IndustryTemplate } from '$lib/types/cost-centres.js';

// Industry templates data
const industryTemplates: IndustryTemplate[] = [
  {
    id: 'hospitality',
    name: 'Hospitality',
    industry: 'Hospitality',
    description: 'Standard locations and roles for hospitality businesses including restaurants, hotels, and bars.',
    locations: [
      { code: 'KITCHEN', name: 'Kitchen', description: 'Main kitchen area' },
      { code: 'BAR', name: 'Bar', description: 'Bar and beverage service area' },
      { code: 'DINING', name: 'Dining Room', description: 'Main dining area' },
      { code: 'RECEPTION', name: 'Reception', description: 'Front desk and reception area' },
      { code: 'HOUSEKEEPING', name: 'Housekeeping', description: 'Cleaning and maintenance' },
      { code: 'MAINTENANCE', name: 'Maintenance', description: 'Building and equipment maintenance' }
    ],
    roles: [
      { code: 'HEAD_CHEF', name: 'Head Chef', description: 'Kitchen management and food preparation', hourlyRate: 35.00 },
      { code: 'SOUS_CHEF', name: 'Sous Chef', description: 'Assistant kitchen management', hourlyRate: 28.00 },
      { code: 'COOK', name: 'Cook', description: 'Food preparation and cooking', hourlyRate: 22.00 },
      { code: 'KITCHEN_HAND', name: 'Kitchen Hand', description: 'Kitchen support and cleaning', hourlyRate: 18.00 },
      { code: 'BAR_MANAGER', name: 'Bar Manager', description: 'Bar management and service', hourlyRate: 30.00 },
      { code: 'BARTENDER', name: 'Bartender', description: 'Beverage service and preparation', hourlyRate: 20.00 },
      { code: 'WAITER', name: 'Waiter/Waitress', description: 'Table service and customer care', hourlyRate: 18.00 },
      { code: 'HOST', name: 'Host/Hostess', description: 'Greeting and seating customers', hourlyRate: 16.00 },
      { code: 'MANAGER', name: 'Manager', description: 'General business management', hourlyRate: 40.00 },
      { code: 'SUPERVISOR', name: 'Supervisor', description: 'Team supervision and coordination', hourlyRate: 25.00 }
    ]
  },
  {
    id: 'healthcare',
    name: 'Healthcare',
    industry: 'Healthcare',
    description: 'Standard locations and roles for healthcare facilities including hospitals, clinics, and aged care.',
    locations: [
      { code: 'EMERGENCY', name: 'Emergency Department', description: 'Emergency and urgent care' },
      { code: 'WARD', name: 'General Ward', description: 'General patient care wards' },
      { code: 'ICU', name: 'Intensive Care Unit', description: 'Critical care unit' },
      { code: 'OPERATING', name: 'Operating Theatre', description: 'Surgical procedures' },
      { code: 'PHARMACY', name: 'Pharmacy', description: 'Medication dispensing and management' },
      { code: 'LABORATORY', name: 'Laboratory', description: 'Medical testing and analysis' },
      { code: 'ADMIN', name: 'Administration', description: 'Administrative and clerical support' },
      { code: 'MAINTENANCE', name: 'Maintenance', description: 'Facility maintenance and support' }
    ],
    roles: [
      { code: 'DOCTOR', name: 'Doctor', description: 'Medical practitioner', hourlyRate: 120.00 },
      { code: 'NURSE', name: 'Registered Nurse', description: 'Patient care and medical support', hourlyRate: 45.00 },
      { code: 'EN', name: 'Enrolled Nurse', description: 'Patient care support', hourlyRate: 35.00 },
      { code: 'PCA', name: 'Personal Care Assistant', description: 'Personal care and support', hourlyRate: 25.00 },
      { code: 'PHARMACIST', name: 'Pharmacist', description: 'Medication management', hourlyRate: 60.00 },
      { code: 'TECHNICIAN', name: 'Medical Technician', description: 'Medical equipment operation', hourlyRate: 40.00 },
      { code: 'ADMIN', name: 'Administrative Staff', description: 'Administrative support', hourlyRate: 25.00 },
      { code: 'MANAGER', name: 'Manager', description: 'Department or facility management', hourlyRate: 80.00 }
    ]
  },
  {
    id: 'retail',
    name: 'Retail',
    industry: 'Retail',
    description: 'Standard locations and roles for retail businesses including shops, supermarkets, and specialty stores.',
    locations: [
      { code: 'SALES_FLOOR', name: 'Sales Floor', description: 'Main sales area' },
      { code: 'CASHIER', name: 'Cashier Area', description: 'Point of sale and checkout' },
      { code: 'STOCKROOM', name: 'Stockroom', description: 'Inventory storage and management' },
      { code: 'FITTING', name: 'Fitting Room', description: 'Customer fitting and changing area' },
      { code: 'CUSTOMER_SERVICE', name: 'Customer Service', description: 'Customer support and inquiries' },
      { code: 'ADMIN', name: 'Administration', description: 'Administrative and office area' }
    ],
    roles: [
      { code: 'STORE_MANAGER', name: 'Store Manager', description: 'Store management and operations', hourlyRate: 35.00 },
      { code: 'ASSISTANT_MANAGER', name: 'Assistant Manager', description: 'Assistant store management', hourlyRate: 28.00 },
      { code: 'SALES_ASSOCIATE', name: 'Sales Associate', description: 'Customer service and sales', hourlyRate: 20.00 },
      { code: 'CASHIER', name: 'Cashier', description: 'Point of sale operations', hourlyRate: 18.00 },
      { code: 'STOCK_CLERK', name: 'Stock Clerk', description: 'Inventory management and stocking', hourlyRate: 18.00 },
      { code: 'SUPERVISOR', name: 'Supervisor', description: 'Team supervision and coordination', hourlyRate: 25.00 },
      { code: 'SECURITY', name: 'Security', description: 'Store security and loss prevention', hourlyRate: 22.00 }
    ]
  },
  {
    id: 'manufacturing',
    name: 'Manufacturing',
    industry: 'Manufacturing',
    description: 'Standard locations and roles for manufacturing facilities and production plants.',
    locations: [
      { code: 'PRODUCTION', name: 'Production Floor', description: 'Main production area' },
      { code: 'ASSEMBLY', name: 'Assembly Line', description: 'Product assembly area' },
      { code: 'QUALITY', name: 'Quality Control', description: 'Quality testing and inspection' },
      { code: 'WAREHOUSE', name: 'Warehouse', description: 'Raw materials and finished goods storage' },
      { code: 'MAINTENANCE', name: 'Maintenance', description: 'Equipment maintenance and repair' },
      { code: 'OFFICE', name: 'Office', description: 'Administrative and management offices' }
    ],
    roles: [
      { code: 'PRODUCTION_MANAGER', name: 'Production Manager', description: 'Production management and coordination', hourlyRate: 45.00 },
      { code: 'SUPERVISOR', name: 'Production Supervisor', description: 'Production line supervision', hourlyRate: 35.00 },
      { code: 'OPERATOR', name: 'Machine Operator', description: 'Production equipment operation', hourlyRate: 25.00 },
      { code: 'ASSEMBLER', name: 'Assembler', description: 'Product assembly and construction', hourlyRate: 22.00 },
      { code: 'QUALITY_INSPECTOR', name: 'Quality Inspector', description: 'Quality control and testing', hourlyRate: 28.00 },
      { code: 'MAINTENANCE_TECH', name: 'Maintenance Technician', description: 'Equipment maintenance and repair', hourlyRate: 32.00 },
      { code: 'WAREHOUSE_WORKER', name: 'Warehouse Worker', description: 'Inventory management and logistics', hourlyRate: 20.00 }
    ]
  }
];

export const GET: RequestHandler = async () => {
  try {
    return json(industryTemplates);
  } catch (error) {
    console.error('Unexpected error in GET /api/cost-centres/templates:', error);
    return json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
};
