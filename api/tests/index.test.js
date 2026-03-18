import { jest } from '@jest/globals';
import { addDeprecationHeaders } from '../index.js';

describe('API Server', () => {
  describe('Middleware - addDeprecationHeaders', () => {
    it('should add deprecation headers for deprecated versions', () => {
      const req = {};
      const res = { set: jest.fn() };
      const next = jest.fn();

      const middleware = addDeprecationHeaders('v1', true, '2025-12-31');
      middleware(req, res, next);

      expect(res.set).toHaveBeenCalledWith({
        'X-API-Version-Deprecated': 'true',
        'X-API-Deprecation-Date': '2025-12-31',
        'X-API-Version': 'v1'
      });
      expect(next).toHaveBeenCalled();
    });

    it('should add only version header for non-deprecated versions', () => {
      const req = {};
      const res = { set: jest.fn() };
      const next = jest.fn();

      const middleware = addDeprecationHeaders('v2', false);
      middleware(req, res, next);

      expect(res.set).toHaveBeenCalledWith({ 'X-API-Version': 'v2' });
      expect(next).toHaveBeenCalled();
    });

    it('should use TBD as default deprecation date', () => {
      const req = {};
      const res = { set: jest.fn() };
      const next = jest.fn();

      const middleware = addDeprecationHeaders('v1', true);
      middleware(req, res, next);

      expect(res.set).toHaveBeenCalledWith({
        'X-API-Version-Deprecated': 'true',
        'X-API-Deprecation-Date': 'TBD',
        'X-API-Version': 'v1'
      });
    });
  });
});
