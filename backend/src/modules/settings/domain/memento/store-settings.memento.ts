import { Injectable } from '@nestjs/common';

export interface StoreSettingsSnapshot {
  name: string;
  businessName: string | null;
  ruc: string | null;
  contactEmail: string | null;
  phone: string | null;
  address: string | null;
  taxPercentage: string;
  logoUrl: string | null;
  status: string;
}

/**
 * Patrón GoF: Memento.
 * Encapsula un snapshot inmutable de la configuración de la tienda (`StoreSetting`)
 * en un instante dado para permitir rollback seguro ante errores de edición.
 */
export class StoreSettingsMemento {
  readonly capturedAt: Date;
  private readonly state: StoreSettingsSnapshot;

  constructor(state: StoreSettingsSnapshot) {
    this.capturedAt = new Date();
    this.state = Object.freeze({ ...state });
  }

  getState(): StoreSettingsSnapshot {
    return { ...this.state };
  }
}

/**
 * Caretaker del patrón Memento.
 * Administra la pila acotada de snapshots previos de `StoreSetting` en memoria.
 */
@Injectable()
export class ConfigHistoryCaretaker {
  private readonly history: StoreSettingsMemento[] = [];
  private readonly maxSnapshots = 20;

  save(snapshot: StoreSettingsSnapshot): StoreSettingsMemento {
    const memento = new StoreSettingsMemento(snapshot);
    this.history.push(memento);
    if (this.history.length > this.maxSnapshots) {
      this.history.shift();
    }
    return memento;
  }

  popLatest(): StoreSettingsMemento | undefined {
    return this.history.pop();
  }

  listHistory(): Array<{ capturedAt: string; state: StoreSettingsSnapshot }> {
    return this.history.map((m) => ({
      capturedAt: m.capturedAt.toISOString(),
      state: m.getState(),
    }));
  }
}
