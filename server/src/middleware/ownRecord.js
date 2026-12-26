// Health data is private: a user can change only their own records.
// 404 = there is no such record, 403 = it belongs to another person.
import { ApiError } from '../utils/ApiError.js';
import { parseId } from '../utils/validators.js';

export function ownRecord(findById) {
  return async function checkOwner(req, res, next) {
    const record = await findById(parseId(req.params.id));
    if (!record) throw new ApiError(404, 'Record not found');
    if (record.user_id !== req.userId) throw new ApiError(403, 'This record belongs to another person');
    req.record = record;
    next();
  };
}
