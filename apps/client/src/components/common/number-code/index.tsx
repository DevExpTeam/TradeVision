import { ChangeEvent, useEffect, useRef, useState, forwardRef, FocusEvent, KeyboardEvent, ClipboardEvent } from 'react';
import { Input } from '../../../ui';

function convertValueToList(value: string | undefined, len: number) {
    const ret: string[] = new Array(len).fill('');

    if (value) {
        for (let i = 0; i < len; i++) {
            ret[i] = value.toString().charAt(i);
        }
    }

    return ret;
}

interface NumberCodeProps {
    value?: string;
    defaultValue?: string;
    onChange?: (value: string) => void;
    len?: number;
}

interface NumberInputProps {
    value?: string;
    onChange: (value: string) => void;
    onBackspace: () => void;
    autoFocus: boolean;
    readOnly: boolean;
}

const NumberInput = forwardRef<HTMLInputElement, NumberInputProps>((props, ref) => {
    const { value, onChange, autoFocus, readOnly, onBackspace } = props;
    const preValue = useRef(value);
    const [selfValue, setSelfValue] = useState(value || '');
    const onChangeHandle = (e: ChangeEvent<HTMLInputElement>) => {
        const currentValue = e.target.value;

        if (currentValue && !/^\d$/.test(currentValue)) {
            return;
        }

        setSelfValue(currentValue);
        onChange(currentValue);
    };
    const onKeyDownHandle = (e: KeyboardEvent) => {
        if (e.key === 'Tab') {
            return e.preventDefault();
        } else if (e.key === 'Backspace') {
            onBackspace();
        }
    };
    const onFocusHandle = (e: FocusEvent<HTMLInputElement>) => {
        e.target.select();
    };

    useEffect(() => {
        if (preValue.current !== value) {
            setSelfValue(value || '');
            preValue.current = value;
        }
    }, [value]);

    return (
        <div className="w-13 h-20 overflow-hidden">
            <Input
                autoFocus={autoFocus}
                readOnly={readOnly}
                maxLength={1}
                ref={ref}
                onKeyDown={onKeyDownHandle}
                onFocus={onFocusHandle}
                value={selfValue}
                onChange={onChangeHandle}
                onPaste={(e) => e.preventDefault()}
                className="bg-palette-gray-800 h-20 text-center rounded-md text-3xl font-bold"
            />
        </div>
    );
});

NumberInput.displayName = 'NumberInput';

function NumberCode(props: NumberCodeProps) {
    const { value, defaultValue, onChange, len } = props;
    const usedLen = len || 6;
    const preValue = useRef(value);
    const refs = useRef<HTMLInputElement[]>(new Array(usedLen).fill(null));
    const [valueList, setValueList] = useState<string[]>(convertValueToList(value || defaultValue, usedLen));
    const onClickHandle = () => {
        const index = valueList.findIndex((val) => val === null || val === '');

        if (index >= 0 && index < usedLen - 1) {
            refs.current[index].focus();
        }
    };
    const onChangeHandle = (index: number, val: string) => {
        const reset = [...valueList];

        reset[index] = val;
        setValueList(reset);

        if (onChange) {
            onChange(reset.join(''));
        }

        if (val) {
            refs.current[index].blur();

            if (index !== usedLen - 1) {
                setTimeout(() => {
                    refs.current[index + 1].focus();
                });
            }
        }
    };
    const onBackspaceHandle = (index: number) => {
        const val = valueList[index];

        if (!val && index !== 0) {
            setTimeout(() => {
                refs.current[index - 1].focus();
            });
        }
    };
    const onPasteHandle = (e: ClipboardEvent<HTMLDivElement>) => {
        const text = e.clipboardData.getData('text').trim();

        if (text && text.length >= usedLen) {
            setValueList(text.substring(0, usedLen).split(''));

            if (onChange) {
                onChange(text);
            }
        }
    };

    useEffect(() => {
        if (value !== preValue.current) {
            setValueList(convertValueToList(value, usedLen));
            preValue.current = value;
        }
    }, [value]);

    return (
        <div
            className="flex items-center justify-between h-20 gap-2 p-2"
            onClick={onClickHandle}
            onPaste={onPasteHandle}
        >
            {valueList.map((val, key) => (
                <NumberInput
                    key={key}
                    autoFocus={key === 0}
                    readOnly={key > 0 && !valueList[key - 1]}
                    ref={(e) => {
                        refs.current[key] = e as HTMLInputElement;
                    }}
                    value={val}
                    onChange={onChangeHandle.bind(null, key)}
                    onBackspace={onBackspaceHandle.bind(null, key)}
                />
            ))}
        </div>
    );
}

export default NumberCode;
