import { AppIcon } from './AppIcon';
import { Pressable } from 'react-native';
import { Search, X } from 'lucide-react-native';
import { AppInput } from './AppInput';
export function AppSearchBar({ value, onChangeText, placeholder = 'Search...' }: { value: string; onChangeText: (value: string) => void; placeholder?: string }) {
  return <AppInput value={value} onChangeText={onChangeText} placeholder={placeholder} accessibilityLabel={placeholder} autoCorrect={false} returnKeyType="search" leading={<AppIcon icon={Search} size={20} tone="muted"/>} trailing={value ? <Pressable accessibilityRole="button" accessibilityLabel="Clear search" onPress={() => onChangeText('')} className="h-12 w-12 items-center justify-center"><AppIcon icon={X} size={18} tone="muted"/></Pressable> : undefined}/>;
}
