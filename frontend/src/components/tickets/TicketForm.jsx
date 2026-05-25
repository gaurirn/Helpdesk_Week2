/**
 * Reusable ticket form — used for both Create and Edit.
 * Controlled with React Hook Form.
 */
import { useForm } from 'react-hook-form'
import { Loader2 } from 'lucide-react'
import { CATEGORIES, PRIORITIES, STATUSES, DEPARTMENTS } from '../../utils/helpers'

export default function TicketForm({ defaultValues = {}, onSubmit, isLoading, mode = 'create' }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ defaultValues })

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {/* Row 1 — Name & Department */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="label">Employee Name <span className="text-red-500">*</span></label>
          <input
            {...register('employee_name', { required: 'Name is required', minLength: { value: 2, message: 'At least 2 characters' } })}
            className="input-field"
            placeholder="e.g. Sarah Johnson"
          />
          {errors.employee_name && <p className="text-xs text-red-500 mt-1">{errors.employee_name.message}</p>}
        </div>

        <div>
          <label className="label">Department <span className="text-red-500">*</span></label>
          <select {...register('department', { required: 'Department is required' })} className="select-field">
            <option value="">Select department…</option>
            {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
          {errors.department && <p className="text-xs text-red-500 mt-1">{errors.department.message}</p>}
        </div>
      </div>

      {/* Row 2 — Category, Priority, Status */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="label">Issue Category <span className="text-red-500">*</span></label>
          <select {...register('issue_category', { required: 'Category is required' })} className="select-field">
            <option value="">Select category…</option>
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          {errors.issue_category && <p className="text-xs text-red-500 mt-1">{errors.issue_category.message}</p>}
        </div>

        <div>
          <label className="label">Priority <span className="text-red-500">*</span></label>
          <select {...register('priority', { required: 'Priority is required' })} className="select-field">
            <option value="">Select priority…</option>
            {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
          {errors.priority && <p className="text-xs text-red-500 mt-1">{errors.priority.message}</p>}
        </div>

        {mode === 'edit' && (
          <div>
            <label className="label">Status</label>
            <select {...register('status')} className="select-field">
              {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        )}
      </div>

      {/* Description */}
      <div>
        <label className="label">Description <span className="text-red-500">*</span></label>
        <textarea
          {...register('description', { required: 'Description is required', minLength: { value: 10, message: 'At least 10 characters' } })}
          rows={4}
          className="input-field resize-none"
          placeholder="Describe the issue in detail…"
        />
        {errors.description && <p className="text-xs text-red-500 mt-1">{errors.description.message}</p>}
      </div>

      {/* Resolution notes (edit only) */}
      {mode === 'edit' && (
        <div>
          <label className="label">Resolution Notes</label>
          <textarea
            {...register('resolution_notes')}
            rows={3}
            className="input-field resize-none"
            placeholder="Describe how the issue was resolved…"
          />
        </div>
      )}

      {/* Submit */}
      <div className="flex justify-end gap-3 pt-2">
        <button type="submit" disabled={isLoading} className="btn-primary min-w-[120px] justify-center">
          {isLoading ? (
            <><Loader2 size={15} className="animate-spin" /> Saving…</>
          ) : (
            mode === 'create' ? 'Create Ticket' : 'Save Changes'
          )}
        </button>
      </div>
    </form>
  )
}
