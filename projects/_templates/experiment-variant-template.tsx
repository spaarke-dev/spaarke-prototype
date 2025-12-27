import {
  makeStyles,
  tokens,
  Text,
  Card,
  Button,
} from '@fluentui/react-components';

const useStyles = makeStyles({
  container: {
    padding: tokens.spacingHorizontalL,
  },
  header: {
    marginBottom: tokens.spacingVerticalL,
  },
  content: {
    // Add your styles here
  },
});

/**
 * Variant A: [Description]
 *
 * [Explain the approach this variant takes]
 */
export function VariantA() {
  const styles = useStyles();

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <Text size={500} weight="semibold">
          Variant A - [Title]
        </Text>
        <br />
        <Text size={200} style={{ color: tokens.colorNeutralForeground2 }}>
          [Subtitle or description]
        </Text>
      </div>

      <Card className={styles.content}>
        <Text>
          Implement your experimental UI here.
        </Text>
        <br /><br />
        <Button appearance="primary">Example Action</Button>
      </Card>
    </div>
  );
}
