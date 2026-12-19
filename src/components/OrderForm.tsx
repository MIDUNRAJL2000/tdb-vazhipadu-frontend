import { zodResolver } from '@hookform/resolvers/zod'
import { useId } from 'react'
import { useForm, type FieldError as FormFieldError } from 'react-hook-form'
import { NAKSHATRAS } from '../lib/nakshatras'
import {
  emptyOrderForm,
  earliestOfferingDate,
  formatOfferingDate,
  latestOfferingDate,
  orderFormSchema,
  type OrderFormInput,
  type OrderFormValues,
} from '../lib/orderFormSchema'
import FieldError from './FieldError'

type OrderFormProps = {
  onSubmit: (values: OrderFormValues) => void
}

const fieldClassName =
  'w-full rounded border border-stone-400 bg-white px-3 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700 aria-invalid:border-red-700'

function errorAttributes(error: FormFieldError | undefined, errorId: string) {
  return {
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error ? errorId : undefined,
  }
}

function OrderForm({ onSubmit }: OrderFormProps) {
  const fieldIdPrefix = useId()
  const fieldIds = {
    devoteeName: `${fieldIdPrefix}-devotee-name`,
    phone: `${fieldIdPrefix}-phone`,
    nakshatra: `${fieldIdPrefix}-nakshatra`,
    offeringDate: `${fieldIdPrefix}-offering-date`,
  }
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<OrderFormInput, unknown, OrderFormValues>({
    resolver: zodResolver(orderFormSchema),
    defaultValues: emptyOrderForm,
    mode: 'onSubmit',
    reValidateMode: 'onChange',
  })

  return (
    <form
      noValidate
      aria-label="Devotee details"
      onSubmit={(event) => void handleSubmit(onSubmit)(event)}
      className="flex flex-col gap-4"
    >
      <div className="flex flex-col gap-1">
        <label htmlFor={fieldIds.devoteeName} className="font-medium">
          Devotee name
        </label>
        <input
          id={fieldIds.devoteeName}
          type="text"
          autoComplete="name"
          className={fieldClassName}
          {...errorAttributes(errors.devoteeName, `${fieldIds.devoteeName}-error`)}
          {...register('devoteeName')}
        />
        <FieldError id={`${fieldIds.devoteeName}-error`} message={errors.devoteeName?.message} />
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor={fieldIds.phone} className="font-medium">
          Phone number
        </label>
        <input
          id={fieldIds.phone}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="98765 43210"
          className={fieldClassName}
          {...errorAttributes(errors.phone, `${fieldIds.phone}-error`)}
          {...register('phone')}
        />
        <FieldError id={`${fieldIds.phone}-error`} message={errors.phone?.message} />
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor={fieldIds.nakshatra} className="font-medium">
          Nakshatra
        </label>
        <select
          id={fieldIds.nakshatra}
          className={fieldClassName}
          {...errorAttributes(errors.nakshatra, `${fieldIds.nakshatra}-error`)}
          {...register('nakshatra')}
        >
          <option value="">Select a nakshatra</option>
          {NAKSHATRAS.map((nakshatra) => (
            <option key={nakshatra} value={nakshatra}>
              {nakshatra}
            </option>
          ))}
        </select>
        <FieldError id={`${fieldIds.nakshatra}-error`} message={errors.nakshatra?.message} />
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor={fieldIds.offeringDate} className="font-medium">
          Offering date
        </label>
        <input
          id={fieldIds.offeringDate}
          type="date"
          min={formatOfferingDate(earliestOfferingDate())}
          max={formatOfferingDate(latestOfferingDate())}
          className={fieldClassName}
          {...errorAttributes(errors.offeringDate, `${fieldIds.offeringDate}-error`)}
          {...register('offeringDate')}
        />
        <FieldError id={`${fieldIds.offeringDate}-error`} message={errors.offeringDate?.message} />
      </div>
      <div>
        <button
          type="submit"
          className="rounded bg-amber-800 px-4 py-2 font-semibold text-white hover:bg-amber-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
        >
          Place order
        </button>
      </div>
    </form>
  )
}

export default OrderForm
