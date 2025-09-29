lssMvcApp.controllerProvider.register("ClaimlistCtrl", ['$scope', 'commonLssService', 'lssAPIFactory', function ($scope, commonLssService,lssAPIFactory) {
    updateTokens();
    commonLssService.setTitle("Claim List");
    $scope.$on("$locationChangeStart", function (event) {
        if (typeof ($scope.frmClaim) != 'undefined')
        confirmLeavePage(event, $scope.frmClaim.$dirty, commonLssService.getTarget())
    });
    var _envid = localStorageService.get("userProfileData").EnvId;
    var _empid = localStorageService.get("userProfileData").EmployeeId;
    var claimnumber = "%%";
    var ClaimsWithMatter = '';
    var IsClaimNumberContains = "Y";
    $scope.ShowGrid = false;
    $scope.isGroupingShowed = false;
    SetFocus('BeginsWith', 500, 1);
    //$scope.Labels1 = GetScreenLocalizationLabels("ResponseHome");
    //$scope.Labels = GetScreenLocalizationLabels("ClaimsList");
    $scope.Labels = commonLssService.getCurrentLabels();

    $scope.LoadCLGrid = function () {
        $scope.ShowGrid = true;
        localStorageService.add("cDirty", 'false');
        if ($("#ClaimNumber").val() === "")
        {
            claimnumber = "";
        }
        else
        {
            claimnumber = EscapeSpecialChars($("#ClaimNumber").val());
        }
        
        if (claimnumber === "")
            claimnumber = "%%";
        else if (claimnumber !== "" && $scope.rdoSelectOptions === 'C')
            claimnumber = "%" + claimnumber + "%";
        else if (claimnumber !== "" && $scope.rdoSelectOptions === 'B')
            claimnumber = claimnumber + "%";
        else if (claimnumber !== "" && $scope.rdoSelectOptions === 'E')
            claimnumber = claimnumber;

        if ($scope.rdoMatterOption === "Y")
        {
            ClaimsWithMatter = "Y";
        }
        else if ($scope.rdoMatterOption === "N")
        {
            ClaimsWithMatter = "N";
        }
        else
        {
            ClaimsWithMatter = "ANY";
        }
        $scope.LoadClaimsListGrid.read();
        $scope.ClaimListGridOptions.autoBind = true;
        $scope.ClaimListGrid.setDataSource($scope.LoadClaimsListGrid);
        $scope.ClaimListGrid.dataSource.page(1);
    }

    $scope.ClearSearch = function () {
        $('input:radio[name=rdoSelectOptions]:nth(0)').attr('checked', true);
        $scope.rdoMatterOption = '';
        $("#ClaimNumber").val("");
    }

    $scope.ClaimListGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS ClaimList Grid Export', 'ClaimListGrid'));

    $scope.LoadClaimsListGrid = new kendo.data.DataSource({
        transport: {
            read: function (options) {                
                if (options.data.sort != undefined && options.data.sort.length != 0) {
                    sortColumn(options.data.sort);
                }
                if (options.data.filter != undefined && options.data.filter.length != 0) {
                    $scope.filterData = $scope.GetGridFilterData(options.data.filter);
                }
                else {
                    $scope.filterData = "";
                         }
                $.ajax({
                    url: getClaimListAPI,
                    dataType: "json",
                    type: 'POST',
                    contentType: "application/json",
                    data: JSON.stringify({
                        Envid: _envid,
                        ClaimNumber: claimnumber,
                        SortColumn: $scope.sortOrderData == "" ? " o.cust_reference_no asc" : $scope.sortOrderData,
                        WithMatter: ClaimsWithMatter,
                        StartRec: options.data.skip + 1,
                        EndRec: options.data.skip + options.data.take,
                        GridFilter: $scope.filterData,
                    }),
                    success: function (result) {
                        if (result !== null)
                            options.success(result);
                    },
                    error: function (result) {
                        options.error(result);
                    }
                });
            }
        },
        serverPaging: true,
        serverSorting: true,
        serverFiltering: true,
        pageSize: $scope.ClaimListGridOptions.pageable.pageSize,
        schema: {
            model: {
                id: "",
                fields: {
                    claim_number: { editable: false, nullable: false },
                    last_updated_dtm: { editable: false, nullable: true, type:"date"},
                    matter_id: { editable: false, nullable: true, type: "string" },
                    matter_name: { editable: false, nullable: true },
                    effective_dt: { editable: false, nullable: true, type: "date" },
                    lead_claim: { editable: false, nullable: true },
                    lead_matter: { editable: false, nullable: true }
                }
            },
            total: function (response) {
                if (response.length > 0) {
                    var totalrows = response[0].TotalRows;
                    if (totalrows == 0)
                        return 0;
                    else
                        return totalrows;
                }
            }
        }
        
    });

    
    
    $scope.GetGridFilterData = function (data) {
        var gridFilter = [];
        if (data) {
            if (data.filters.length > 0) {
                $.each(data.filters, function (field, fValue) {
                    var fieldName = $scope.GetGridFieldName(fValue['field']);
                    if (data.filters[0].field == "last_updated_dtm" || data.filters[0].field == "effective_dt") {
                        data.filters[0].value = kendo.toString(kendo.parseDate(data.filters[0].value, "yyyy/MM/ddTHH:mm:ss"), "MM/dd/yyyy");
                    }
                    gridFilter.push({ field: fieldName, operators: fValue['operator'], value: fValue['value'] })
                });
                return gridFilter;
            }
        }
        return null;
    };
    $scope.GetGridFieldName = function (field) {
        switch (field) {
            case "claim_number":
                return "o.cust_reference_no";
            case "last_updated_dtm":
                return "o.last_updated_dtm";
            case "matter_id":
                return "matter_id";
            case "matter_name":
                return "matter_name";
            case "effective_dt":
                return "effective_dt";
            case "lead_claim":
                return "lead_claim";
            case "lead_matter":
                return "lead_matter";

        }
    }
    $scope.GridSortData = [{
        key: "claim_number", Value: "o.cust_reference_no"
    }, {
        key: "last_updated_dtm", Value: "o.last_updated_dtm"
    }, {
        key: "matter_id", Value: "matter_id"
    }, {
        key: "matter_name", Value: "matter_name"
    }, {
        key: "effective_dt", Value: "effective_dt"
    }, {
        key: "lead_claim", Value: "lead_claim"
    }, {
        key: "lead_matter", Value: "lead_matter"
    }];
    $scope.sortOrderData = "";
    function sortColumn(sortData) {
        if (sortData.length != 0) {
            for (var i = 0; i <= $scope.GridSortData.length - 1; i++) {
                if ($scope.GridSortData[i].key == sortData[0].field) {
                    $scope.value = $scope.GridSortData[i].Value;
                    break;
                }
            }
            $scope.sortOrderData = ' ' + $scope.value + " " + sortData[0].dir + '';
        }
    }
    function filterColumn(filterData) {

        $scope.Datafilter = "";
        if (filterData.length != 0) {
            for (var j = 0; j <= filterData.length - 1; j++) {
                for (var i = 0; i <= $scope.GridSortData.length - 1; i++) {
                    if ($scope.GridSortData[i].key == filterData[j].field) {

                        var field = $scope.GridSortData[i].Value;
                        var isDate = false;
                        if (filterData[j].field.indexOf('_dt') > 0) {
                            field = 'CAST (' + field + ' AS DATE) ';
                            isDate = true;
                        }

                        switch (filterData[j].operator) {
                            case "eq":
                                if (isDate) {
                                    $scope.Datafilter = field + ' = ' + "'" + kendo.toString(filterData[j].value, 'yyyy-MM-dd') + "'";
                                } else {
                                $scope.Datafilter = field + ' like ' + "'" + filterData[j].value + "'";
                                }
                                break;
                            case "neq":
                                if (isDate) {
                                    $scope.Datafilter = field + ' <> ' + "'" + kendo.toString(filterData[j].value, 'yyyy-MM-dd') + "'";
                                } else {
                                    $scope.Datafilter = field + ' not like ' + "'" + filterData[j].value + "'";
                                }
                                break;
                            case "startswith":
                                $scope.Datafilter = field + ' like ' + "'" + filterData[j].value + "%'";
                                break;
                            case "endswith":
                                $scope.Datafilter = field + ' like' + "'%" + filterData[j].value + "'";
                                break;
                            case "contains":
                                $scope.Datafilter = field + ' like' + "'%" + filterData[j].value + "%'";
                                break;
                            case "doesnotcontain":
                                $scope.Datafilter = field + ' not like' + "'%" + filterData[j].value + "%'";
                                break;
                            case "gte":
                                if (isDate) {
                                    $scope.Datafilter = field + ' >=' + "'" + kendo.toString(filterData[j].value, 'yyyy-MM-dd') + "'";
                                }
                                else {
                                    $scope.Datafilter = field + ' >=' + "'" + filterData[j].value + "'";
                                }
                                break;
                            case "gt":
                                if (isDate) {
                                    $scope.Datafilter = field + ' >' + "'" + kendo.toString(filterData[j].value, 'yyyy-MM-dd') + "'";
                                } else {
                                    $scope.Datafilter = field + ' >' + "'" + filterData[j].value + "'";
                                }
                                break;
                            case "lte":
                                if (isDate) {
                                    $scope.Datafilter = field + ' <=' + "'" + kendo.toString(filterData[j].value, 'yyyy-MM-dd') + "'";
                                } else {
                                    $scope.Datafilter = field + ' <=' + "'" + filterData[j].value + "'";
                                }
                                break;
                            case "lt":
                                if (isDate) {
                                    $scope.Datafilter = field + ' <' + "'" + kendo.toString(filterData[j].value, 'yyyy-MM-dd') + "'";
                                }
                                else {
                                    $scope.Datafilter = field + ' <' + "'" + filterData[j].value + "'";
                                }
                                break;

                            case "isnull":
                                $scope.Datafilter = field + " IS NULL ";
                                break;
                            case "isnotnull":
                                $scope.Datafilter = field + " IS NOT NULL ";
                                break;
                        }
                    }
                }
                $scope.gridFilterData += $scope.Datafilter + " and ";
            }
        }
    }
    $scope.ClaimListGridOptions.dataSource = $scope.LoadClaimsListGrid;

    $scope.ClaimListGridOptions.columns = [{ field: "claim_number", title: $scope.Labels.grdClaimNumber,
attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright"} },
        { field: "last_updated_dtm", title: $scope.Labels.grdLastUpdatedDate, width: "200px", template: "#= kendo.toString(kendo.parseDate(last_updated_dtm, 'yyyy-MM-dd'), 'MM/dd/yyyy') #", minScreenWidth: mobileWidth },
        { field: "matter_id", title: $scope.Labels.grdMatterId,
attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright"} },
        { field: "matter_name", title: $scope.Labels.grdMatterName, minScreenWidth: mobileWidth },
        { field: "effective_dt", title: $scope.Labels.grdEffDate,  width: "200px", template: "#=(effective_dt== null) ? ' ' : kendo.toString(kendo.parseDate(effective_dt, 'yyyy-MM-dd'), 'MM/dd/yyyy') #" },
        { field: "lead_claim", title: $scope.Labels.grdLeadClaim },
        { field: "lead_matter", title: $scope.Labels.grdLeadMatter, minScreenWidth: mobileWidth },
        //{ command: ["destroy"], title: "&nbsp;", width: "250px" }
        { template: kendo.template($("#command-template").html()), width: "70px" }
    ];

    $scope.ClaimListGridOptions.autoBind = false;
    $scope.ClaimListGridOptions.editable = "inline";

    $scope.DeleteClaimData = function (obj) {
        var data = obj.dataItem;
        bootbox.dialog({
            message: $scope.Labels.DeleteMsg,
            title: $scope.Labels.DeleteHeader,
            buttons: {
                Yes: {
                    label: $scope.Labels.DeleteYesMsg,
                    callback: function () {
                        lssAPIFactory.lssAPIConnect('POST', deleteClaimAPI,
                           {
                               Envid: _envid,
                               OccurrenceId: data.occurrence_id,
                               Empid: _empid
                           })
                                .success(function (result) {
                                    showLssNotification('', 'Data deleted successfully', 'success');
                                    $scope.LoadClaimsListGrid.read();
                                    })
                                .error(function (result) {
                                alert(result);
                                });
                    }
                },
                NO: {
                    label: $scope.Labels.DeleteNoMsg
                }
            }
        });
    }

    angular.element(document).ready(function () {
        var url = window.location.hash;
        var Ids = url.substring(url.lastIndexOf('/') + 1);
        var searchFormId = Ids.split(",")[0];

        if (Ids !== "Claimlist" && searchFormId.length > 0) {
            $("#ClaimNumber").val(searchFormId);
            setTimeout(function () { $('#submitButton').trigger('click'); });
        }
    });

    $('#claimListDiv').bind('keydown', function (e) {
        if (e.target.id == "" && (e.keyCode == 13 || e.charCode == 13 || e.which == 13)) {
            e.preventDefault();
            $scope.LoadClaimsListGrid.read();
        }
    });
    $scope.adjustGridWidth = function () {
        var grid = $("#ClaimListGrid").data("kendoGrid");

        if (grid.options.scrollable) {
            grid.thead.closest("table").css({ "min-width": '100%' });
        }
        grid.tbody.closest("table").css({ "min-width": '100%' });
    };
    $scope.closeFilter = function () {
        $("#wrapper").addClass("toggled");
        $scope.adjustGridWidth();
    }

    $scope.toggleFilter = function () {
        $("#wrapper").toggleClass("toggled");
        $scope.adjustGridWidth();
    }

}]);
