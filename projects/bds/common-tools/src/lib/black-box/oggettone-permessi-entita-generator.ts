import {
  PermessoEntitaStoredProcedure,
  EntitaStoredProcedure,
  PermessoStoredProcedure,
  CategoriaPermessiStoredProcedure,
} from "@bds/internauta-model";

/**
 * identifica l'operazione da svolgere sul permesso
 */
export enum OggettoneOperation {
  ADD,
  REMOVE,
}

/**
 * Classe che gestisce l'oggettone da passare alla manage permission della blackbox
 */
export class OggettonePermessiEntitaGenerator {
  private permessiEntita: PermessoEntitaStoredProcedure[];

  constructor(permessiEntita: PermessoEntitaStoredProcedure[]) {
    if (!permessiEntita) {
      this.permessiEntita = [];
    } else {
      this.permessiEntita = permessiEntita;
    }
  }

  /**
   * aggiunge facendo eventuale merge le PermessoEntitaStoredProcedure passate a quelle già presenti nell'oggettone
   * @param permessiEntitaStoredProcedures le PermessoEntitaStoredProcedure da aggiungere
   */
  public addPermessoEntitaStoredProcedures(permessiEntitaStoredProcedures: PermessoEntitaStoredProcedure[]) {
    permessiEntitaStoredProcedures.forEach((permessoEntita) => {
      if (this.permessiEntita.length === 0) {
        // devo quindi creare tutto l'oggettone (soggetto, oggetto, con categoria)
        this.permessiEntita = permessiEntitaStoredProcedures;
      } else {
        // altrimenti devo cercare il PermessoEntitaStoredProcedure(soggetto, oggetto e categorie) da aggiornare, lo cerco tramite soggetto e oggetto
        const permessiEntitaIndex = this.findPermessoEntitaIndexBySoggettoOggetto(
          this.permessiEntita,
          permessoEntita.soggetto,
          permessoEntita.oggetto
        );
        // se trovo il PermessoEntitaStoredProcedure, allora devo vedere se esiste la categoria identificata da ambito e tipo passati come parametro
        if (permessiEntitaIndex >= 0) {
          const categorie: CategoriaPermessiStoredProcedure[] = this.permessiEntita[permessiEntitaIndex].categorie;
          const categorieToAdd: CategoriaPermessiStoredProcedure[] = permessoEntita.categorie;
          // controllo se esiste almeno una categoria
          if (categorie && categorie.length > 0) {
            // visto che esiste almeno una categoria, cerco la categoria identificata da ambito e tipo passati
            categorieToAdd.forEach((categoriaToAdd) => {
              const categoriaIndex = this.findCategoriaIndexByAmbitoTipo(categorie, categoriaToAdd.ambito, categoriaToAdd.tipo);
              // se trovo la categoria cercata, devo andare a cercare al suo interno i permessi passati come parametro
              if (categoriaIndex >= 0) {
                const permessiOggettone: PermessoStoredProcedure[] =
                  this.permessiEntita[permessiEntitaIndex].categorie[categoriaIndex].permessi;
                const permessiToAdd: PermessoStoredProcedure[] = categoriaToAdd.permessi;
                if (permessiOggettone && permessiOggettone.length > 0) {
                  permessiToAdd.forEach((permessoToAdd) => {
                    const permessiIndex = this.findPermessoIndexByPredicato(permessiOggettone, permessoToAdd.predicato);
                    // cerco il permesso in base al predicato passato
                    if (permessiIndex >= 0) {
                      // dato che l'ho trovato, lo aggiorno
                      const permessoOggettoneAggiornato: PermessoStoredProcedure = this.updatePermesso(
                        this.permessiEntita[permessiEntitaIndex].categorie[categoriaIndex].permessi[permessiIndex],
                        permessoToAdd
                      );
                      this.permessiEntita[permessiEntitaIndex].categorie[categoriaIndex].permessi[permessiIndex] =
                        permessoOggettoneAggiornato;
                    } else {
                      // non ho trovato il pemesso
                      this.permessiEntita[permessiEntitaIndex].categorie[categoriaIndex].permessi.push(permessoToAdd);
                    }
                  });
                } else {
                  // può essere che non ci siano permessi
                  this.permessiEntita[permessiEntitaIndex].categorie[categoriaIndex].permessi = permessiToAdd;
                }
              } else {
                // non ho trovato la categoria cercata
                this.permessiEntita[permessiEntitaIndex].categorie.push(categoriaToAdd);
              }
            });
          } else {
            // può essere che non esistano categorie
            this.permessiEntita[permessiEntitaIndex].categorie = categorieToAdd;
          }
        } else {
          // non ho trovato il PermessoEntitaStoredProcedure
          this.permessiEntita.push(permessoEntita);
        }
      }
    });
  }

  public getPermessiEntita(): PermessoEntitaStoredProcedure[] {
    return this.permessiEntita;
  }

  /**
   * aggiunge/aggiorna o rimuove un permesso. Lo aggiunge o lo rimuove in al posto giusto nell'oggettone
   * @param soggetto
   * @param oggetto
   * @param ambito
   * @param tipo
   * @param permessi
   * @param operation ADD o REMOVE
   */
  public managePermessoOggettone(
    soggetto: EntitaStoredProcedure,
    oggetto: EntitaStoredProcedure,
    ambito: string,
    tipo: string,
    permessi: PermessoStoredProcedure[],
    operation: OggettoneOperation
  ) {
    // se l'oggettone è vuoto allora devo sicuramente aggiungere tutto quello passato
    if (this.permessiEntita.length === 0 && operation === OggettoneOperation.ADD) {
      // devo quindi creare tutto l'oggettone (soggetto, oggetto, con categoria)
      this.permessiEntita.push(this.buildNewPermessoEntita(soggetto, oggetto, ambito, tipo, permessi));
    } else {
      // altrimenti devo cercare il PermessoEntitaStoredProcedure(soggetto, oggetto e categorie) da aggiornare, lo cerco tramite soggetto e oggetto
      const permessiEntitaIndex = this.findPermessoEntitaIndexBySoggettoOggetto(this.permessiEntita, soggetto, oggetto);
      // se trovo il PermessoEntitaStoredProcedure, allora devo vedere se esiste la categoria identificata da ambito e tipo passati come parametro
      if (permessiEntitaIndex >= 0) {
        const categorie: CategoriaPermessiStoredProcedure[] = this.permessiEntita[permessiEntitaIndex].categorie;
        // controllo se esiste almeno una categoria
        if (categorie && categorie.length > 0) {
          // visto che esiste almeno una categoria, cerco la categoria identificata da ambito e tipo passati
          const categoriaIndex = this.findCategoriaIndexByAmbitoTipo(categorie, ambito, tipo);
          // se trovo la categoria cercata, devo andare a cercare al suo interno i permessi passati come parametro
          if (categoriaIndex >= 0) {
            const permessiOggettone: PermessoStoredProcedure[] =
              this.permessiEntita[permessiEntitaIndex].categorie[categoriaIndex].permessi;
            if (permessiOggettone && permessiOggettone.length > 0) {
              permessi.forEach((permesso) => {
                const permessiIndex = this.findPermessoIndexByPredicato(permessiOggettone, permesso.predicato);
                // cerco il permesso in base al predicato passato
                if (permessiIndex >= 0) {
                  // dato che l'ho trovato, se devo aggiungere allora lo aggiorno
                  if (operation === OggettoneOperation.ADD) {
                    const permessoOggettoneAggiornato: PermessoStoredProcedure = this.updatePermesso(
                      this.permessiEntita[permessiEntitaIndex].categorie[categoriaIndex].permessi[permessiIndex],
                      permesso
                    );
                    this.permessiEntita[permessiEntitaIndex].categorie[categoriaIndex].permessi[permessiIndex] =
                      permessoOggettoneAggiornato;
                  } else {
                    // se devo rimuovore lo cancello
                    this.permessiEntita[permessiEntitaIndex].categorie[categoriaIndex].permessi.splice(permessiIndex, 1);
                  }
                } else {
                  // non ho trovato il pemesso
                  // se devo aggiugere lo aggiungo
                  if (operation === OggettoneOperation.ADD) {
                    this.permessiEntita[permessiEntitaIndex].categorie[categoriaIndex].permessi.push(permesso);
                  }
                }
              });
            } else {
              // può essere che non ci siano permessi
              // se devo aggiungere, allora creo il nuovo array con i permessi passati
              if (operation === OggettoneOperation.ADD) {
                this.permessiEntita[permessiEntitaIndex].categorie[categoriaIndex].permessi = permessi;
              }
            }
          } else {
            // non ho trovato la categoria cercata
            // se devo aggiungere la agguingo creandola nuova a partire dai dati passati
            if (operation === OggettoneOperation.ADD) {
              this.permessiEntita[permessiEntitaIndex].categorie.push(this.buildCategoria(ambito, tipo, permessi));
            }
          }
        } else {
          // può essere che non esistano categorie
          // se devo aggiungere creo il nuovo array con la categoria creata a partire dai dati passati (ambito, tipo, permessi)
          if (operation === OggettoneOperation.ADD) {
            this.permessiEntita[permessiEntitaIndex].categorie = [this.buildCategoria(ambito, tipo, permessi)];
          }
        }
      } else {
        // non ho trovato il PermessoEntitaStoredProcedure
        // se devo aggiungere, allora lo creo nuovo a partire dai dati passati
        if (operation === OggettoneOperation.ADD) {
          this.permessiEntita.push(this.buildNewPermessoEntita(soggetto, oggetto, ambito, tipo, permessi));
        }
      }
    }
  }

  /**
   * Verifica se il soggetto ha un permesso
   * @param soggetto
   * @param oggetto
   * @param ambito
   * @param tipo
   * @param permessi
   * @returns True se il soggetto ha il permesso, False altrimenti
   */
  public userHasPermission(
    soggetto: EntitaStoredProcedure,
    oggetto: EntitaStoredProcedure,
    ambito: string,
    tipo: string,
    permessi: PermessoStoredProcedure[]
  ): boolean {
    const permessiEntitaIndex = this.findPermessoEntitaIndexBySoggettoOggetto(this.permessiEntita, soggetto, oggetto);
    // se trovo il PermessoEntitaStoredProcedure, allora devo vedere se esiste la categoria identificata da ambito e tipo passati come parametro
    if (permessiEntitaIndex >= 0) {
      const categorie: CategoriaPermessiStoredProcedure[] = this.permessiEntita[permessiEntitaIndex].categorie;
      // controllo se esiste almeno una categoria
      if (categorie && categorie.length > 0) {
        // visto che esiste almeno una categoria, cerco la categoria identificata da ambito e tipo passati
        const categoriaIndex = this.findCategoriaIndexByAmbitoTipo(categorie, ambito, tipo);
        // se trovo la categoria cercata, devo andare a cercare al suo interno i permessi passati come parametro
        if (categoriaIndex >= 0) {
          const permessiOggettone: PermessoStoredProcedure[] =
            this.permessiEntita[permessiEntitaIndex].categorie[categoriaIndex].permessi;
          if (permessiOggettone && permessiOggettone.length > 0) {
            let permessiIndex;
            permessi.forEach((permesso) => {
              permessiIndex = this.findPermessoIndexByPredicato(permessiOggettone, permesso.predicato);
              // cerco il permesso in base al predicato passato
            });
            if (permessiIndex >= 0) {
              // Permesso trovato
              return true;
            }
          }
        }
      }
    }
    return false;
  }

  /**
   * aggiorna un permesso, solo se è da aggiornare. Aggiorna solo i campi passati in permessoNuovo
   * @param permessoOggettone il permesso da aggiornare
   * @param permessoNuovo il permesso con i dati nuovi
   */
  private updatePermesso(
    permessoOggettone: PermessoStoredProcedure,
    permessoNuovo: PermessoStoredProcedure
  ): PermessoStoredProcedure {
    const now: Date = new Date();
    let res = permessoOggettone;
    // posso aggiornare solo se il permesso è nel fututo o ancora in corso
    if (!permessoOggettone.attivo_al || permessoOggettone.attivo_al > now) {
      // non posso fare iniziare un permesso nel passato, per cui se ho passato attivoDal nel passato, non faccio niente
      if (permessoNuovo.attivo_dal && permessoNuovo.attivo_dal >= now) {
        // se il permesso non è ancora iniziato, posso aggiornare la data di partenza, altrimenti no
        if (permessoOggettone.attivo_dal > now) {
          if (permessoNuovo.attivo_dal) {
            res.attivo_dal = permessoNuovo.attivo_dal;
          }
        }

        // aggiorno tutti gli altri campi (se mi sono stati passati)
        if (permessoNuovo.attivo_al) {
          res.attivo_al = permessoNuovo.attivo_al;
        }
        if (permessoNuovo.data_inserimento_riga) {
          res.data_inserimento_riga = permessoNuovo.data_inserimento_riga;
        }
        if (permessoNuovo.data_ultima_modifica) {
          res.data_ultima_modifica = permessoNuovo.data_ultima_modifica;
        }
        if (permessoNuovo.id_permesso_bloccato) {
          res.id_permesso_bloccato = permessoNuovo.id_permesso_bloccato;
        }
        if (permessoNuovo.origine_permesso) {
          res.origine_permesso = permessoNuovo.origine_permesso;
        }
        if (permessoNuovo.propaga_oggetto) {
          res.propaga_oggetto = permessoNuovo.propaga_oggetto;
        }
        if (permessoNuovo.propaga_soggetto) {
          res.propaga_soggetto = permessoNuovo.propaga_soggetto;
        }
        if (permessoNuovo.virtuale) {
          res.virtuale = permessoNuovo.virtuale;
        }
      }
    }
    return res;
  }

  // tslint:disable-next-line:max-line-length
  private findPermessoIndexByPredicato(permessi: PermessoStoredProcedure[], predicato: string): number {
    return permessi.findIndex((p) => p.predicato === predicato);
  }

  // tslint:disable-next-line:max-line-length
  private findPermessoEntitaIndexBySoggettoOggetto(
    permessiEntita: PermessoEntitaStoredProcedure[],
    soggetto: EntitaStoredProcedure,
    oggetto: EntitaStoredProcedure
  ): number {
    return permessiEntita.findIndex(
      (pe) =>
        pe.soggetto.schema === soggetto.schema &&
        pe.soggetto.table === soggetto.table &&
        pe.soggetto.id_provenienza === soggetto.id_provenienza &&
        pe.oggetto.schema === oggetto.schema &&
        pe.oggetto.table === oggetto.table &&
        pe.oggetto.id_provenienza === oggetto.id_provenienza
    );
  }

  // tslint:disable-next-line:max-line-length
  private findCategoriaIndexByAmbitoTipo(categorie: CategoriaPermessiStoredProcedure[], ambito: string, tipo: string): number {
    return categorie.findIndex((c) => c.ambito === ambito && c.tipo === tipo);
  }

  private buildNewPermessoEntita(
    soggetto: EntitaStoredProcedure,
    oggetto: EntitaStoredProcedure,
    ambito: string,
    tipo: string,
    permessi: PermessoStoredProcedure[]
  ): PermessoEntitaStoredProcedure {
    const permessoEntita: PermessoEntitaStoredProcedure = new PermessoEntitaStoredProcedure();
    permessoEntita.soggetto = soggetto;
    permessoEntita.oggetto = oggetto;
    permessoEntita.categorie = [this.buildCategoria(ambito, tipo, permessi)];
    return permessoEntita;
  }

  private buildCategoria(ambito: string, tipo: string, permessi: PermessoStoredProcedure[]): CategoriaPermessiStoredProcedure {
    const categoriaPermessiStoredProcedure: CategoriaPermessiStoredProcedure = new CategoriaPermessiStoredProcedure();
    categoriaPermessiStoredProcedure.ambito = ambito;
    categoriaPermessiStoredProcedure.tipo = tipo;
    categoriaPermessiStoredProcedure.permessi = permessi;
    return categoriaPermessiStoredProcedure;
  }

  public buildPermesso(
    predicato: string,
    propaga_soggetto: boolean,
    propaga_oggetto: boolean,
    virtuale: boolean,
    origine_permesso: string,
    id_permesso_bloccato: number,
    attivo_dal: Date,
    attivo_al: Date,
    entita_veicolante?: EntitaStoredProcedure
  ): PermessoStoredProcedure {
    const permessoStoredProcedure: PermessoStoredProcedure = new PermessoStoredProcedure();
    permessoStoredProcedure.predicato = predicato;
    permessoStoredProcedure.propaga_soggetto = propaga_soggetto;
    permessoStoredProcedure.propaga_oggetto = propaga_oggetto;
    permessoStoredProcedure.origine_permesso = origine_permesso;
    permessoStoredProcedure.id_permesso_bloccato = id_permesso_bloccato;
    permessoStoredProcedure.virtuale = virtuale;
    permessoStoredProcedure.attivo_dal = attivo_dal;
    permessoStoredProcedure.attivo_al = attivo_al;
    permessoStoredProcedure.entita_veicolante = entita_veicolante;
    return permessoStoredProcedure;
  }
  public buildPermessoDaEliminare(predicato: string): PermessoStoredProcedure {
    const permessoStoredProcedure: PermessoStoredProcedure = this.buildPermesso(
      predicato,
      false,
      false,
      false,
      null,
      null,
      null,
      null,
      null
    );
    return permessoStoredProcedure;
  }

  public buildEntita(idProvenienza: number, entitaBlackbox: EntitaBlackbox): EntitaStoredProcedure {
    let entita: EntitaStoredProcedure = new EntitaStoredProcedure();
    const entitaOggettone: EntitaOggettone = getEntita(entitaBlackbox);
    entita.id_provenienza = idProvenienza;
    entita.schema = entitaOggettone.schema;
    entita.table = entitaOggettone.tabella;
    return entita;
  }
}

export enum EntitaBlackbox {
  UTENTI,
  ARCHIVI,
  PEC,
  STRUTTURE,
  PERSONE,
  CONTATTI,
}

interface EntitaOggettone {
  schema: string;
  tabella: string;
}

function getEntita(entitaBlackbox: EntitaBlackbox): EntitaOggettone {
  switch (entitaBlackbox) {
    case EntitaBlackbox.PERSONE:
      return { schema: "baborg", tabella: "persone" };
    case EntitaBlackbox.STRUTTURE:
      return { schema: "baborg", tabella: "strutture" };
    case EntitaBlackbox.PEC:
      return { schema: "baborg", tabella: "pec" };
    case EntitaBlackbox.ARCHIVI:
      return { schema: "scripta", tabella: "archivi" };
    case EntitaBlackbox.UTENTI:
      return { schema: "baborg", tabella: "utenti" };
    case EntitaBlackbox.CONTATTI:
      return { schema: "rubrica", tabella: "contatti" };
  }
}
