import { TRA_TRAIN_TYPES, getTrainColor, getTrainTypeName } from '../../constants/traTrainTypes';
import { FONTS } from '../../constants/designTokens';

interface Props {
  typeCode: string;
  count?: number;
}

export default function TrainTypeTag({ typeCode, count }: Props) {
  const color = getTrainColor(typeCode);
  const name = getTrainTypeName(typeCode);

  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 5,
      fontSize: 12,
      fontFamily: FONTS.zh,
      color: '#AAAAAA',
    }}>
      <span style={{
        width: 8,
        height: 8,
        borderRadius: '50%',
        background: color,
        flexShrink: 0,
      }} />
      {name}
      {count !== undefined && (
        <span style={{ fontFamily: FONTS.label, fontSize: 11, color: '#888888' }}>
          {count}
        </span>
      )}
    </span>
  );
}
