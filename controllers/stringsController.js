const Joi = require('joi');
const StringRecord = require('../models/StringsModel');
const analyzer = require('../utils/analyzer');
const nlp = require('../utils/nlpParser');

class StringsController {
  static async create(req, res, next) {
    try {
      
      const { value } = req.body;
      if (typeof value !== 'string') {
        return res.status(422).json({ message: 'Invalid data type for "value" (must be string)' });
      }

      const props = analyzer.computeProperties(value);
      const id = props.sha256_hash;

      const exists = await StringRecord.findOne({ id });
      if (exists) return res.status(409).json({ message: 'String already exists in the system' });

      const record = new StringRecord({
        id,
        value,
        properties: props,
        created_at: new Date()
      });

      const saved = await record.save();

      return res.status(201).json({
        id: saved.id,
        value: saved.value,
        properties: saved.properties,
        created_at: saved.created_at.toISOString()
      });
    } catch (err) {
      next(err);
    }
  }

  static async getByValue(req, res, next) {
    try {
      const { value } = req.params;
      if (value === undefined) return res.status(400).json({ message: 'Missing value parameter' });

      const props = analyzer.computeProperties(value);
      const id = props.sha256_hash;

      const found = await StringRecord.findOne({ id });
      if (!found) return res.status(404).json({ message: 'String does not exist in the system' });

      return res.status(200).json({
        id: found.id,
        value: found.value,
        properties: found.properties,
        created_at: found.created_at.toISOString()
      });
    } catch (err) {
      next(err);
    }
  }

  static async getAll(req, res, next) {
    try {
      const { is_palindrome, min_length, max_length, word_count, contains_character } = req.query;

      const filtersApplied = {};
      if (is_palindrome !== undefined) {
        if (!['true', 'false'].includes(String(is_palindrome))) {
          return res.status(400).json({ message: 'is_palindrome must be true/false' });
        }
        filtersApplied.is_palindrome = String(is_palindrome) === 'true';
      }
      if (min_length !== undefined) {
        const n = parseInt(min_length, 10);
        if (Number.isNaN(n)) return res.status(400).json({ message: 'min_length must be integer' });
        filtersApplied.min_length = n;
      }
      if (max_length !== undefined) {
        const n = parseInt(max_length, 10);
        if (Number.isNaN(n)) return res.status(400).json({ message: 'max_length must be integer' });
        filtersApplied.max_length = n;
      }
      if (word_count !== undefined) {
        const n = parseInt(word_count, 10);
        if (Number.isNaN(n)) return res.status(400).json({ message: 'word_count must be integer' });
        filtersApplied.word_count = n;
      }
      if (contains_character !== undefined) {
        if (typeof contains_character !== 'string' || contains_character.length !== 1) {
          return res.status(400).json({ message: 'contains_character must be a single character' });
        }
        filtersApplied.contains_character = contains_character;
      }

      const all = await StringRecord.find().sort({ created_at: -1 }).lean();

      const data = all.filter(rec => {
        const p = rec.properties;
        if (filtersApplied.is_palindrome !== undefined && p.is_palindrome !== filtersApplied.is_palindrome) return false;
        if (filtersApplied.min_length !== undefined && p.length < filtersApplied.min_length) return false;
        if (filtersApplied.max_length !== undefined && p.length > filtersApplied.max_length) return false;
        if (filtersApplied.word_count !== undefined && p.word_count !== filtersApplied.word_count) return false;
        if (filtersApplied.contains_character !== undefined) {
          const ch = filtersApplied.contains_character;
          if (!Object.prototype.hasOwnProperty.call(p.character_frequency_map, ch)) return false;
        }
        return true;
      });

      const responseData = data.map(d => ({
        id: d.id,
        value: d.value,
        properties: d.properties,
        created_at: d.created_at.toISOString()
      }));

      return res.status(200).json({
        data: responseData,
        count: responseData.length,
        filters_applied: filtersApplied
      });
    } catch (err) {
      next(err);
    }
  }

  static async filterByNaturalLanguage(req, res, next) {
    try {
      const { query } = req.query;
      if (!query) return res.status(400).json({ message: 'Missing "query" parameter' });

      const parsed = nlp.parseNaturalQuery(query);
      if (!parsed) return res.status(400).json({ message: 'Unable to parse natural language query' });

      if (parsed.min_length !== undefined && parsed.max_length !== undefined && parsed.min_length > parsed.max_length) {
        return res.status(422).json({ message: 'Query parsed but resulted in conflicting filters' });
      }

      const all = await StringRecord.find().sort({ created_at: -1 }).lean();

      const data = all.filter(rec => {
        const p = rec.properties;
        if (parsed.is_palindrome !== undefined && p.is_palindrome !== parsed.is_palindrome) return false;
        if (parsed.min_length !== undefined && p.length < parsed.min_length) return false;
        if (parsed.max_length !== undefined && p.length > parsed.max_length) return false;
        if (parsed.word_count !== undefined && p.word_count !== parsed.word_count) return false;
        if (parsed.contains_character !== undefined) {
          const ch = parsed.contains_character;
          if (!Object.prototype.hasOwnProperty.call(p.character_frequency_map, ch)) return false;
        }
        return true;
      });

      const responseData = data.map(d => ({
        id: d.id,
        value: d.value,
        properties: d.properties,
        created_at: d.created_at.toISOString()
      }));

      return res.status(200).json({
        data: responseData,
        count: responseData.length,
        interpreted_query: {
          original: decodeURIComponent(query),
          parsed_filters: parsed
        }
      });
    } catch (err) {
      next(err);
    }
  }

  static async deleteByValue(req, res, next) {
    try {
      const { value } = req.params;
      if (value === undefined) return res.status(400).json({ message: 'Missing value parameter' });

      const props = analyzer.computeProperties(value);
      const id = props.sha256_hash;

      const deleted = await StringRecord.findOneAndDelete({ id });
      if (!deleted) return res.status(404).json({ message: 'String does not exist in the system' });

      return res.status(204).send();
    } catch (err) {
      next(err);
    }
  }
}

module.exports = StringsController;