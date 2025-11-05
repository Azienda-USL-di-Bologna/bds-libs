import { ExtractFromObject, NextSdrEntity, NextSDRDateTypes } from "../definitions/definitions";

export class UtilityFunctions {
  /**
   * Crea un oggetto in cui le proprietà sono state aggiustate per come se le aspetta il server, per poter essere usato in un Http Post o Patch
   * sostituisce la funzione fixFkFieldsForUpdate()
   * @param origObj oggetto origine
   * @param datepipe
   */
  public static cleanObjForHttpCall(origObj: any, datepipe): any {
    if (typeof origObj !== "object") {
      return origObj;
    }
    let newObj = {};
    let hasProp = false;
    for (const prop in origObj) {
      if (prop) {
        hasProp = true;
        if (datepipe && origObj[prop] instanceof Date) {
          const entity: NextSdrEntity = origObj;
          if (
            entity["nextSdrDateInformation"] &&
            entity["nextSdrDateInformation"][prop] &&
            entity["nextSdrDateInformation"][prop] === NextSDRDateTypes.ZonedDateTime
          ) {
            newObj[prop] = datepipe.transform(origObj[prop], "yyyy-MM-dd'T'HH:mm:ss.SSSSSSZZZZZ");
          } else if (
            entity["nextSdrDateInformation"] &&
            entity["nextSdrDateInformation"][prop] &&
            entity["nextSdrDateInformation"][prop] === NextSDRDateTypes.LocalDateTime
          ) {
            newObj[prop] = datepipe.transform(origObj[prop], "yyyy-MM-dd'T'HH:mm:ss.SSSSSS");
          } else if (
            entity["nextSdrDateInformation"] &&
            entity["nextSdrDateInformation"][prop] &&
            entity["nextSdrDateInformation"][prop] === NextSDRDateTypes.LocalDate
          ) {
            newObj[prop] = datepipe.transform(origObj[prop], "yyyy-MM-dd");
            // tslint:disable-next-line:max-line-length
          } else {
            // questo è il default, nel caso non trovi l'oggetto nextSdrDateInformation nell'entity, per ora lo tratto come un LocalDateTime, andrà poi sostituito in ZonedDateTime quando cambieremo tutto le notre date in ZonedDateTime
            // newObj[prop] = datepipe.transform(origObj[prop], "yyyy-MM-dd'T'HH:mm:ss.SSSSSS");
            newObj[prop] = datepipe.transform(origObj[prop], "yyyy-MM-dd'T'HH:mm:ss.SSSSSSZZZZZ");
          }
        } else if (typeof origObj[prop] === "object") {
          if (origObj[prop] instanceof Array) {
            const origArray = origObj[prop];
            const newArray: any[] = [];
            origArray.forEach((element) => {
              newArray.push(this.cleanObjForHttpCall(element, datepipe));
            });
            newObj[prop] = newArray;
          } else {
            newObj[prop] = this.cleanObjForHttpCall(origObj[prop], datepipe);
          }
        } else {
          newObj[prop] = origObj[prop];
        }
      }
    }
    if (!hasProp) {
      newObj = null;
    }
    return newObj;
  }

  public static cleanArrayForHttpCall(origArray: any[], datepipe): any[] {
    const newArray = [];
    origArray.forEach((element) => {
      newArray.push(this.cleanObjForHttpCall(element, datepipe));
    });
    return newArray;
  }

  public static fixDateFields(obj: any) {
    if (typeof obj !== "object") {
      return obj;
    }
    // const dateFormat = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/;
    const zonedDateTimeFormat = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)*(\+|\-)\d{2}:\d{2}(\[.*\/.*\])*$/;
    const localDateTimeFormat = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)*$/;
    const localDateFormat = /^\d{4}-\d{2}-\d{2}$/;
    // if (entity.nextSdrDateInformation) {
    //     entity.nextSdrDateInformation = {};
    // }
    for (const prop in obj) {
      if (typeof obj[prop] === "string" && prop !== "version") {
        const match = zonedDateTimeFormat.exec(obj[prop]);
        if (match !== null) {
          // è una ZonedDateTime
          const zone: string = match[3];
          let dateString = match[0];
          if (zone) {
            dateString = dateString.replace(zone, "");
          }
          const entity: NextSdrEntity = obj;
          if (!entity["nextSdrDateInformation"]) {
            entity["nextSdrDateInformation"] = {};
          }
          obj[prop] = new Date(dateString);
          // entity["nextSdrDateInformation"][prop] = NextSDRDateTypes.ZonedDateTime;
          // entity.nextSdrDateInformation[prop] = NextSDRDateTypes.ZonedDateTime;
          entity.nextSdrDateInformation[prop] = NextSDRDateTypes.ZonedDateTime;
        } else if (localDateTimeFormat.test(obj[prop])) {
          // è una LocalDateTime
          obj[prop] = new Date(obj[prop]);
          const entity: NextSdrEntity = obj;
          if (!entity["nextSdrDateInformation"]) {
            entity["nextSdrDateInformation"] = {};
          }
          // entity["nextSdrDateInformation"][prop] = NextSDRDateTypes.LocalDateTime;
          // entity.nextSdrDateInformation.[prop] = NextSDRDateTypes.LocalDateTime;
          entity.nextSdrDateInformation[prop] = NextSDRDateTypes.LocalDateTime;
        } else if (localDateFormat.test(obj[prop])) {
          // è una LocalDate
          obj[prop] = new Date(obj[prop]);
          const entity: NextSdrEntity = obj;
          if (!entity["nextSdrDateInformation"]) {
            entity["nextSdrDateInformation"] = {};
          }
          // entity["nextSdrDateInformation"][prop] = NextSDRDateTypes.LocalDate;
          // entity.nextSdrDateInformation.[prop] = NextSDRDateTypes.ZonedDateTime;
          entity.nextSdrDateInformation[prop] = NextSDRDateTypes.LocalDate;
        }
      } else if (obj[prop] && typeof obj[prop] === "object") {
        UtilityFunctions.fixDateFields(obj[prop]);
      }
    }
  }

  public static callFunctionForArray(funct, array: any[]) {
    array.forEach((element) => {
      funct(element);
    });
  }
}

/**
 * Crea una funzione di tipo ExtractFromObject, navigando l'oggetto dato in pasto alla {@link ExtractFromObject}
 * @param dottedNavigationString una stringa del tipo dominio.descrizione
 *        che vuol dire estrai la proprietà descrizione della proprietà dominio dell'object
 *        dato come parametro della {@link ExtractFromObject}
 * @param notFoundValue il valore di default da dare se la proprietà non esiste, default {@literally undefinded}
 */
export function extractValueDotAnnotation(dottedNavigationString: string, notFoundValue?: string): ExtractFromObject {
  return (object: any) => {
    if (!notFoundValue) {
      notFoundValue = undefined;
    }
    const dotSplit = dottedNavigationString.split(".");
    const result = dotSplit.reduce((previousValue, currentValue) => {
      /*
                (previousValue[currentValue] || previousValue[currentValue] === 0)
                perchè senò lo zero viene visto come false
             */
      if (
        typeof previousValue === "object" &&
        (previousValue[currentValue] || previousValue[currentValue] === false || previousValue[currentValue] === 0)
      ) {
        return previousValue[currentValue];
      } else {
        return notFoundValue;
      }
    }, object);
    return result;
  };
}

/**
 * Funzione di utilità per ottenere l'estrazione dal {@param sourceObject} in base
 * al {@param extractFunct} che può essere una stringa è quindi interpretata attraverso {@link extractValueDotAnnotation}
 * oppure una funzione di tipo {@link ExtractFromObject}
 * @param extractFunct
 * @param sourceObject
 * @return l'estrazione dal sourceObjectin base al extractFunct
 */
export function extractValueFromDotAnnotationOrFunction(extractFunct: string | ExtractFromObject, sourceObject: object): Object {
  if (typeof extractFunct === "function") {
    return extractFunct(sourceObject);
  }
  if (typeof extractFunct === "string") {
    return extractValueDotAnnotation(extractFunct)(sourceObject);
  }
  return null;
}
