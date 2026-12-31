import DataTable from "../components/DataTable";

// Bileşen hook içinde tanımlanırsa her render'da tablo baştan kurulur
// ve arama kutusu kapanır, bu yüzden dışarıda duruyor
export function useTable() {
  return { GetTable: DataTable };
}

export default useTable;
