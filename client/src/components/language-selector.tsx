import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTranslation, type Language } from "@/hooks/useTranslation";

export function LanguageSelector() {
  const { language, changeLanguage } = useTranslation();

  const languages = [
    { value: 'en' as Language, label: 'English' },
    { value: 'hi' as Language, label: 'हिंदी' },
    { value: 'mr' as Language, label: 'मराठी' },
  ];

  return (
    <Select value={language} onValueChange={changeLanguage}>
      <SelectTrigger className="w-32" data-testid="language-selector">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {languages.map((lang) => (
          <SelectItem key={lang.value} value={lang.value}>
            {lang.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
