export interface Company {
  name: string;
  code: string;
  vatCode: string;
  address: string;
  email: string;
  phone: string;
}

export interface StoredCompany extends Company {
  id: string;
}
