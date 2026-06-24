"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importStar(require("mongoose"));
const DestinationSchema = new mongoose_1.Schema({
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    nameSi: { type: String, required: true },
    nameTa: { type: String, required: true },
    region: { type: String, required: true },
    regionSi: { type: String, required: true },
    regionTa: { type: String, required: true },
    budget: { type: String, required: true, enum: ["budget", "midRange", "luxury"] },
    category: { type: String, required: true, enum: ["historical", "nature", "beach", "adventure"] },
    image: { type: String, required: true },
    description: { type: String, required: true },
    descriptionSi: { type: String, required: true },
    descriptionTa: { type: String, required: true },
    highlights: { type: [String], default: [] },
    highlightsSi: { type: [String], default: [] },
    highlightsTa: { type: [String], default: [] },
    priceMin: { type: Number, default: 0 },
    priceMax: { type: Number, default: 0 },
    latitude: { type: Number, default: 7.8731 },
    longitude: { type: Number, default: 80.7718 }
});
exports.default = mongoose_1.default.model("Destination", DestinationSchema);
