@if ($paginator->hasPages())
    <nav class="mq-pagination" aria-label="ترقيم الصفحات">
        <span class="mq-pagination-info num">
            عرض {{ $paginator->firstItem() }}–{{ $paginator->lastItem() }} من {{ $paginator->total() }}
        </span>

        <div class="mq-pagination-links">
            @if ($paginator->onFirstPage())
                <span class="btn btn-secondary btn-sm is-disabled" aria-disabled="true">
                    <x-admin.icon name="chevron-right" size="16" />
                    <span>السابق</span>
                </span>
            @else
                <a class="btn btn-secondary btn-sm" href="{{ $paginator->previousPageUrl() }}" rel="prev">
                    <x-admin.icon name="chevron-right" size="16" />
                    <span>السابق</span>
                </a>
            @endif

            @foreach ($elements as $element)
                @if (is_string($element))
                    <span class="mq-pagination-ellipsis" aria-hidden="true">{{ $element }}</span>
                @endif

                @if (is_array($element))
                    @foreach ($element as $page => $url)
                        @if ($page == $paginator->currentPage())
                            <span class="mq-page-link is-current num" aria-current="page">{{ $page }}</span>
                        @else
                            <a class="mq-page-link num" href="{{ $url }}">{{ $page }}</a>
                        @endif
                    @endforeach
                @endif
            @endforeach

            @if ($paginator->hasMorePages())
                <a class="btn btn-secondary btn-sm" href="{{ $paginator->nextPageUrl() }}" rel="next">
                    <span>التالي</span>
                    <x-admin.icon name="chevron-left" size="16" />
                </a>
            @else
                <span class="btn btn-secondary btn-sm is-disabled" aria-disabled="true">
                    <span>التالي</span>
                    <x-admin.icon name="chevron-left" size="16" />
                </span>
            @endif
        </div>
    </nav>
@endif
