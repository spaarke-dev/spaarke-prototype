import { useState } from 'react';
import {
  makeStyles,
  tokens,
  Input,
  Button,
  Dropdown,
  Option,
  Card,
  CardHeader,
  Text,
  Caption1,
  Subtitle2,
  Body1,
  Divider,
  Badge,
  Spinner,
} from '@fluentui/react-components';
import { SearchRegular, CopyRegular } from '@fluentui/react-icons';

const useStyles = makeStyles({
  root: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalL,
  },
  searchRow: {
    display: 'flex',
    gap: tokens.spacingHorizontalM,
    alignItems: 'end',
    flexWrap: 'wrap',
  },
  searchField: {
    flex: '1 1 300px',
  },
  resultsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
    gap: tokens.spacingHorizontalM,
  },
  iconCard: {
    cursor: 'pointer',
    ':hover': {
      backgroundColor: tokens.colorNeutralBackground1Hover,
    },
  },
  iconPreview: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: '80px',
    backgroundColor: tokens.colorNeutralBackground3,
    borderRadius: tokens.borderRadiusMedium,
    marginBottom: tokens.spacingVerticalS,
  },
  iconSvg: {
    width: '48px',
    height: '48px',
  },
  iconMeta: {
    display: 'flex',
    gap: tokens.spacingHorizontalXS,
    flexWrap: 'wrap',
  },
  emptyState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: tokens.spacingVerticalXXXL,
    gap: tokens.spacingVerticalM,
    color: tokens.colorNeutralForeground3,
  },
  instructionCard: {
    padding: tokens.spacingVerticalL,
  },
  instructionList: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalS,
    paddingLeft: tokens.spacingHorizontalL,
  },
  codeBlock: {
    fontFamily: tokens.fontFamilyMonospace,
    fontSize: tokens.fontSizeBase200,
    backgroundColor: tokens.colorNeutralBackground3,
    padding: `${tokens.spacingVerticalXS} ${tokens.spacingHorizontalS}`,
    borderRadius: tokens.borderRadiusSmall,
  },
  svgPreviewPanel: {
    padding: tokens.spacingVerticalM,
  },
  svgCode: {
    fontFamily: tokens.fontFamilyMonospace,
    fontSize: tokens.fontSizeBase100,
    backgroundColor: tokens.colorNeutralBackground3,
    padding: tokens.spacingVerticalS,
    borderRadius: tokens.borderRadiusSmall,
    overflow: 'auto',
    maxHeight: '200px',
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-all',
  },
});

interface SearchResult {
  name: string;
  style: string;
  size: number;
  svgContent?: string;
}

// Mock search results for prototype — in real use, the MCP server provides these
const mockSearchResults: Record<string, SearchResult[]> = {
  briefcase: [
    { name: 'Briefcase', style: 'Regular', size: 20 },
    { name: 'Briefcase', style: 'Filled', size: 20 },
    { name: 'Briefcase', style: 'Regular', size: 24 },
    { name: 'BriefcaseMedical', style: 'Regular', size: 20 },
    { name: 'BriefcaseOff', style: 'Regular', size: 20 },
  ],
  document: [
    { name: 'Document', style: 'Regular', size: 20 },
    { name: 'Document', style: 'Filled', size: 20 },
    { name: 'DocumentAdd', style: 'Regular', size: 20 },
    { name: 'DocumentArrowLeft', style: 'Regular', size: 20 },
    { name: 'DocumentBulletList', style: 'Regular', size: 20 },
    { name: 'DocumentCheckmark', style: 'Regular', size: 20 },
    { name: 'DocumentCopy', style: 'Regular', size: 20 },
    { name: 'DocumentDismiss', style: 'Regular', size: 20 },
    { name: 'DocumentEdit', style: 'Regular', size: 20 },
    { name: 'DocumentSearch', style: 'Regular', size: 20 },
  ],
  money: [
    { name: 'Money', style: 'Regular', size: 20 },
    { name: 'Money', style: 'Filled', size: 20 },
    { name: 'MoneyCalculator', style: 'Regular', size: 20 },
    { name: 'MoneyHand', style: 'Regular', size: 20 },
    { name: 'MoneyOff', style: 'Regular', size: 20 },
  ],
  gavel: [
    { name: 'Gavel', style: 'Regular', size: 20 },
    { name: 'Gavel', style: 'Filled', size: 20 },
    { name: 'Gavel', style: 'Regular', size: 24 },
    { name: 'GavelProhibited', style: 'Regular', size: 20 },
  ],
  person: [
    { name: 'Person', style: 'Regular', size: 20 },
    { name: 'Person', style: 'Filled', size: 20 },
    { name: 'PersonAccounts', style: 'Regular', size: 20 },
    { name: 'PersonAdd', style: 'Regular', size: 20 },
    { name: 'PersonBoard', style: 'Regular', size: 20 },
    { name: 'PersonCall', style: 'Regular', size: 20 },
  ],
  checkmark: [
    { name: 'Checkmark', style: 'Regular', size: 20 },
    { name: 'CheckmarkCircle', style: 'Regular', size: 20 },
    { name: 'CheckmarkCircle', style: 'Filled', size: 20 },
    { name: 'CheckmarkSquare', style: 'Regular', size: 20 },
    { name: 'CheckmarkStarburst', style: 'Regular', size: 20 },
  ],
};

export const BrowseTab: React.FC = () => {
  const styles = useStyles();
  const [query, setQuery] = useState('');
  const [styleFilter, setStyleFilter] = useState<string>('All');
  const [sizeFilter, setSizeFilter] = useState<string>('All');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [selectedResult, setSelectedResult] = useState<SearchResult | null>(null);

  const handleSearch = () => {
    if (!query.trim()) return;
    setSearching(true);
    setHasSearched(true);
    setSelectedResult(null);

    // Simulate MCP search — in real session, Claude would use the MCP tool
    setTimeout(() => {
      const key = query.toLowerCase().trim();
      const matched = mockSearchResults[key] ?? [];
      let filtered = matched;
      if (styleFilter !== 'All') {
        filtered = filtered.filter(r => r.style === styleFilter);
      }
      if (sizeFilter !== 'All') {
        filtered = filtered.filter(r => r.size === Number(sizeFilter));
      }
      setResults(filtered);
      setSearching(false);
    }, 600);
  };

  return (
    <div className={styles.root}>
      {/* Instructions */}
      <Card className={styles.instructionCard}>
        <Subtitle2>How to use the Icon Browser</Subtitle2>
        <Divider style={{ margin: `${tokens.spacingVerticalS} 0` }} />
        <Body1>
          This tab works with the <strong>FluentUI Icons MCP Server</strong> to search
          and retrieve icon SVGs. In a Claude Code session:
        </Body1>
        <ol className={styles.instructionList}>
          <li>
            Ask Claude to search for icons:{' '}
            <span className={styles.codeBlock}>
              &quot;Search for briefcase icons using the FluentUI MCP&quot;
            </span>
          </li>
          <li>
            Claude uses <span className={styles.codeBlock}>search_icons</span> to find matches
          </li>
          <li>
            Get the SVG content:{' '}
            <span className={styles.codeBlock}>
              &quot;Get the SVG for Briefcase20Regular&quot;
            </span>
          </li>
          <li>
            Claude uses <span className={styles.codeBlock}>get_icon_svg</span> to retrieve the raw SVG
          </li>
          <li>
            Review and approve icons, then add them to the inventory data file
          </li>
        </ol>
        <Caption1 style={{ color: tokens.colorNeutralForeground3 }}>
          The prototype below shows a simulated search. The real workflow uses the MCP server
          tools during a Claude Code session.
        </Caption1>
      </Card>

      {/* Search Bar */}
      <div className={styles.searchRow}>
        <Input
          className={styles.searchField}
          placeholder="Search icons (e.g., briefcase, document, money, gavel, person, checkmark)"
          contentBefore={<SearchRegular />}
          value={query}
          onChange={(_e, data) => setQuery(data.value)}
          onKeyDown={e => e.key === 'Enter' && handleSearch()}
        />
        <Dropdown
          placeholder="Style"
          value={styleFilter}
          onOptionSelect={(_e, data) => setStyleFilter(data.optionValue ?? 'All')}
        >
          <Option value="All">All Styles</Option>
          <Option value="Regular">Regular</Option>
          <Option value="Filled">Filled</Option>
        </Dropdown>
        <Dropdown
          placeholder="Size"
          value={sizeFilter}
          onOptionSelect={(_e, data) => setSizeFilter(data.optionValue ?? 'All')}
        >
          <Option value="All">All Sizes</Option>
          <Option value="16">16px</Option>
          <Option value="20">20px</Option>
          <Option value="24">24px</Option>
          <Option value="28">28px</Option>
          <Option value="32">32px</Option>
          <Option value="48">48px</Option>
        </Dropdown>
        <Button appearance="primary" onClick={handleSearch} disabled={searching}>
          {searching ? <Spinner size="tiny" /> : 'Search'}
        </Button>
      </div>

      {/* Results */}
      {!hasSearched && (
        <div className={styles.emptyState}>
          <SearchRegular style={{ fontSize: '48px' }} />
          <Subtitle2>Search for Fluent UI icons</Subtitle2>
          <Caption1>
            Try searching: briefcase, document, money, gavel, person, checkmark
          </Caption1>
        </div>
      )}

      {hasSearched && results.length === 0 && !searching && (
        <div className={styles.emptyState}>
          <Caption1>No icons found for &quot;{query}&quot;</Caption1>
          <Caption1>
            In a real session, the MCP server searches the full Fluent UI icon library.
          </Caption1>
        </div>
      )}

      {results.length > 0 && (
        <>
          <Caption1>{results.length} results for &quot;{query}&quot;</Caption1>
          <div className={styles.resultsGrid}>
            {results.map((result, idx) => {
              const fullName = `${result.name}${result.size}${result.style}`;
              return (
                <Card
                  key={`${fullName}-${idx}`}
                  className={styles.iconCard}
                  onClick={() => setSelectedResult(result)}
                >
                  <CardHeader
                    header={<Text weight="semibold">{result.name}</Text>}
                    description={
                      <div className={styles.iconMeta}>
                        <Badge appearance="outline" size="small">
                          {result.style}
                        </Badge>
                        <Badge appearance="outline" size="small">
                          {result.size}px
                        </Badge>
                      </div>
                    }
                    action={
                      <Button
                        appearance="subtle"
                        icon={<CopyRegular />}
                        size="small"
                        title={`Copy: ${fullName}`}
                      />
                    }
                  />
                  <div className={styles.iconPreview}>
                    <Caption1 className={styles.codeBlock}>{fullName}</Caption1>
                  </div>
                </Card>
              );
            })}
          </div>
        </>
      )}

      {/* SVG Preview Panel */}
      {selectedResult && (
        <Card className={styles.svgPreviewPanel}>
          <Subtitle2>
            {selectedResult.name}{selectedResult.size}{selectedResult.style}
          </Subtitle2>
          <Divider style={{ margin: `${tokens.spacingVerticalS} 0` }} />
          <Caption1>
            To retrieve the actual SVG, ask Claude in a session:
          </Caption1>
          <div className={styles.svgCode}>
            Use the FluentUI MCP to get the SVG for {selectedResult.name}{selectedResult.size}{selectedResult.style}
          </div>
          <Caption1 style={{ marginTop: tokens.spacingVerticalS, color: tokens.colorNeutralForeground3 }}>
            The MCP&apos;s <code>get_icon_svg</code> tool will return the raw SVG content
            that can be saved to the inventory.
          </Caption1>
        </Card>
      )}
    </div>
  );
};
