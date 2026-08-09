import { Transform, type TransformFnParams } from 'class-transformer';

// Custom decorator (в библиотеке class-transformer по умолчанию нету декоратора trim)
// не забываем установить transform: true в глобальном ValidationPipe
export const Trim = () => {
  return Transform(({ value }: TransformFnParams) => {
    const typedValue: unknown = value;
    return typeof typedValue === 'string' ? typedValue.trim() : typedValue;
  });
};
