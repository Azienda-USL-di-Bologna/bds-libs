import { Table } from "primeng/table";

export class CsvExtractor {
  private isFunction = (obj: any) => !!(obj && obj.constructor && obj.call && obj.apply);

  /**
   * Si occupa di scavare dentro un oggetto attraverso una stringa che rappresenta il path da seguire
   * @param data
   * @param field
   */
  private splitStringAndGetValueObject(data: any, field: any): any {
    const fields: string[] = field.split(".");
    let value = data;
    for (let i = 0, len = fields.length; i < len; ++i) {
      if (value == null) {
        return null;
      }
      value = value[fields[i]];
    }
    return value;
  }

  /**
   * Se value è un boolean ritorna una stringa Si/No a seconda del valore, altrimenti restituisce value così com'è
   * @param value
   */
  private convertValueIfBoolean(value: any, column): any {
    let res = value === true ? "Si" : value === false ? "No" : value;
    if ((res === undefined || res === null) && column && column.fieldType && column.fieldType === "boolean") {
      res = false;
    }
    return res;
  }

  /**
   * Si occupa di costruire una stringa a partire da un array e da un identificativo del campo con cui costruire la medesima
   */
  /* private buildValueForArrayField(data: any, arrayField: string, objectField: string, token: string) {
        let value = "";
        if (data[arrayField]) {
            for (const el of data[arrayField]) {
                value += this.splitStringAndGetValueObject(el, objectField) + token;
            }
            if (value.length > 0) {
                value = value.substring(0, value.length - token.length);
            }
        }
        return value;
    } */

  /**
   * Estrae il contenuto del campo field dal record data passati come parametri
   * @param field Chiave del campo
   * @param data Record da cui estrarre il campo
   * */
  private resolveFieldData(data: any, field: any, column?: any): any {
    if (data && field) {
      if (this.isFunction(field)) {
        return this.convertValueIfBoolean(field(data), column);
        /* } else if (column && column.addtionalInfoCsv) {
                if (column.addtionalInfoCsv.type === "list") {
                    return this.buildValueForArrayField(data, column.addtionalInfoCsv.arrayField,
                            column.addtionalInfoCsv.objectField, column.addtionalInfoCsv.token);
                } else if (column.addtionalInfoCsv.type === "function") {
                    return column.addtionalInfoCsv.exe(data);
                }
                return null; */
      } else if (field.indexOf(".") === -1) {
        return this.convertValueIfBoolean(data[field], column);
      } else {
        return this.convertValueIfBoolean(this.splitStringAndGetValueObject(data, field), column);
      }
    } else {
      return null;
    }
  }

  /**
   * Genera e lancia il download del file CSV di una tabella
   * @param table Tabella
   */
  public exportCsv(table: Table) {
    const data = table.filteredValue || table.value;
    let csv = ""; //\ufeff

    // headers
    for (let i = 0; i < table.columns.length; i++) {
      const column = table.columns[i];
      if (column.exportable !== false && column.field) {
        csv += '"' + (column.header || column.field) + '"';

        if (i < table.columns.length - 1) {
          csv += table.csvSeparator;
        }
      }
    }

    // body
    if (data) {
      data.forEach((record, i) => {
        csv += "\n";
        for (let j = 0; j < table.columns.length; j++) {
          const column = table.columns[j];
          if (column.exportable !== false && column.field) {
            const cellData = [];
            if (column.subfields) {
              column.subfields.forEach((element) => {
                cellData.push(this.resolveFieldData(record, element));
              });
            } else {
              cellData.push(this.resolveFieldData(record, column.field, column));
            }
            csv += '"'; // Delimitatore iniziale del campo
            for (let k = 0; k < cellData.length; k++) {
              if (cellData[k] !== null) {
                cellData[k] = String(cellData[k]).replace(/"/g, '""');
              } else {
                cellData[k] = "";
              }
              if (column.separator) {
                csv += cellData[k] + column.separator[k]; // Separatore dei campi calcolati
              } else {
                csv += cellData[k];
              }
            }
            csv += '"'; // Delimitatore finale del campo
            if (j < table.columns.length - 1) {
              csv += table.csvSeparator;
            }
          }
        }
      });
    }

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const nav = window.navigator as any;

    if (nav.msSaveOrOpenBlob) {
      nav.msSaveOrOpenBlob(blob, table.exportFilename + ".csv");
    } else {
      const link = document.createElement("a");
      link.style.display = "none";
      document.body.appendChild(link);
      if (link.download !== undefined) {
        link.setAttribute("href", URL.createObjectURL(blob));
        link.setAttribute("download", table.exportFilename + ".csv");
        link.click();
      } else {
        csv = "data:text/csv;charset=utf-8," + csv;
        window.open(encodeURI(csv));
      }
      document.body.removeChild(link);
    }
  }
}
