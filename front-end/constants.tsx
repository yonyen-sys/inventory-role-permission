
import { Product, User, ActivityLog, Category } from './types';

export const MOCK_PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'MacBook Pro 14"',
    sku: 'LAP-MBP-14-M2',
    category: 'Electronics',
    price: 1999.00,
    stockLevel: 42,
    maxStock: 50,
    status: 'In Stock',
    image: 'https://picsum.photos/seed/laptop/400/300',
    description: 'M2 Chip, 16GB RAM, 512GB SSD'
  },
  {
    id: '2',
    name: 'QuietComfort Ultra',
    sku: 'AUD-BS-QC-U',
    category: 'Accessories',
    price: 349.00,
    stockLevel: 8,
    maxStock: 60,
    status: 'Low Stock',
    image: 'https://picsum.photos/seed/headphones/400/300',
    description: 'Wireless Noise Cancelling'
  },
  {
    id: '3',
    name: 'ErgoPro Chair',
    sku: 'FUR-ERG-WHI',
    category: 'Home Office',
    price: 599.00,
    stockLevel: 0,
    maxStock: 25,
    status: 'Out of Stock',
    image: 'https://picsum.photos/seed/chair/400/300',
    description: 'Task Seating White/Grey'
  },
  {
    id: '4',
    name: 'UltraSharp 27" 4K',
    sku: 'MON-U-274K',
    category: 'Electronics',
    price: 749.00,
    stockLevel: 125,
    maxStock: 135,
    status: 'In Stock',
    image: 'https://picsum.photos/seed/monitor/400/300',
    description: 'IPS Panel, USB-C'
  }
];

export const MOCK_USERS: User[] = [
  { id: 'u1', name: 'John Doe', email: 'john@example.com', role: 'Admin', status: 'Active', lastLogin: '2 hours ago' },
  { id: 'u2', name: 'Jane Smith', email: 'jane@example.com', role: 'Employee', status: 'Active', lastLogin: '5 hours ago' },
  { id: 'u3', name: 'Robert Brown', email: 'robert@example.com', role: 'Employee', status: 'Inactive', lastLogin: '1 day ago' },
  { id: 'u4', name: 'Emily White', email: 'emily@white.com', role: 'Employee', status: 'Active', lastLogin: '3 days ago' }
];

export const MOCK_ACTIVITY: ActivityLog[] = [
  { id: 'a1', action: 'Added 50x MacBook Pro M3', user: 'Sarah Miller', role: 'Admin', dateTime: 'Oct 24, 2023 · 14:45', status: 'Verified', sku: 'APPLE-MBP-2024' },
  { id: 'a2', action: 'Stock Transfer: Warehouse B', user: 'David Chen', role: 'Employee', dateTime: 'Oct 24, 2023 · 13:20', status: 'Pending Approval' },
  { id: 'a3', action: 'Removed Damaged Unit', user: 'Mike Peters', role: 'Employee', dateTime: 'Oct 24, 2023 · 11:05', status: 'Verified' }
];

export const MOCK_CATEGORIES: Category[] = [
  {
    id: 'CAT-001',
    name: 'Electronics',
    count: 1240,
    updatedAt: '2h ago',
    icon: 'devices',
    children: [
      { id: 'CAT-001-1', name: 'Laptops & MacBooks', count: 412, updatedAt: '2h ago', icon: 'laptop_mac' },
      { id: 'CAT-001-2', name: 'Smartphones', count: 828, updatedAt: '2h ago', icon: 'smartphone' }
    ]
  },
  { id: 'CAT-042', name: 'Home Furniture', count: 542, updatedAt: 'yesterday', icon: 'chair' },
  { id: 'CAT-089', name: 'Office Supplies', count: 2105, updatedAt: '3 days ago', icon: 'description' }
];
