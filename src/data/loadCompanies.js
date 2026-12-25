import companiesCsv from '../../data/companies.csv?raw';
import { parseCompaniesCsv } from '../utils/companyData';

/**
 * Load, validate, and normalize the bundled 600-company dataset.
 */
export function loadCompanies() {
  return parseCompaniesCsv(companiesCsv);
}
