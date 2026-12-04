"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConfigHistoryCaretaker = exports.StoreSettingsMemento = void 0;
const common_1 = require("@nestjs/common");
class StoreSettingsMemento {
    capturedAt;
    state;
    constructor(state) {
        this.capturedAt = new Date();
        this.state = Object.freeze({ ...state });
    }
    getState() {
        return { ...this.state };
    }
}
exports.StoreSettingsMemento = StoreSettingsMemento;
let ConfigHistoryCaretaker = class ConfigHistoryCaretaker {
    history = [];
    maxSnapshots = 20;
    save(snapshot) {
        const memento = new StoreSettingsMemento(snapshot);
        this.history.push(memento);
        if (this.history.length > this.maxSnapshots) {
            this.history.shift();
        }
        return memento;
    }
    popLatest() {
        return this.history.pop();
    }
    listHistory() {
        return this.history.map((m) => ({
            capturedAt: m.capturedAt.toISOString(),
            state: m.getState(),
        }));
    }
};
exports.ConfigHistoryCaretaker = ConfigHistoryCaretaker;
exports.ConfigHistoryCaretaker = ConfigHistoryCaretaker = __decorate([
    (0, common_1.Injectable)()
], ConfigHistoryCaretaker);
//# sourceMappingURL=store-settings.memento.js.map