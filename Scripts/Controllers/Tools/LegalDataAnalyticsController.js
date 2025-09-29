var profileData = localStorageService.get("userProfileData");
lssMvcApp.controllerProvider.register("LegalDataAnalyticsCtrl", ['$scope', '$http', 'commonLssService', function ($scope, $http, commonLssService) {

    updateTokens();

    $scope.$on("fieldSettingsLoaded", function (e, labels) {

        var _envid = profileData.EnvId;
        var _empid = profileData.EmployeeId;

        commonLssService.setTitle("Legal Data Analytics");

        $scope.Labels = commonLssService.getCurrentLabels();

        $("#LegalDataAnayticsGrid").hide();
        //Start ---- Country combobox
        $.ajax({
            url: SavePremonitionData,
            data: {
                iEnvId: _envid,
                iEmpId: _empid,
            },
            dataType: "json",
            async: false,
            cache: false,
            success: function (result) {
                //options.success(result);

            },
            error: function (result) {

            }
        });
        $scope.CountryDataSource = {
            transport: {
                read: function (options) {
                    $.ajax({
                        url: GetPremonitionCountry,
                        dataType: "json",
                        data: {
                            iEnvId: _envid
                        },
                        success: function (result) {
                            if (result !== null) {

                                $scope.FilteredData = [];
                                $scope.SupportDataTables = result;
                                options.success(result);
                                //$('#cmbCountry').data("kendoComboBox").list.width("auto");

                            }
                            else
                                options.error(null);
                        },
                        error: function (result) {
                            options.error(result);
                        }
                    });
                }
            }
        };
        $scope.OnChangeCountry = function () {
            $scope.CaseNumber = null;
            $scope.SelectedState = null;
            $scope.selectedAttorney = null;
            $scope.SelectedCourt = null;

            $scope.attorneyList = [];
            $('#attorneyHeader').prop("checked", false);
            $('#attorneyitems_listbox').find("li").each(function () {
                if ($(this).find("input").is(":checked") == true)
                    $(this).find("input").trigger("click");
            });
            var attornyMultiSelect = $('#attorneyitems').data("kendoMultiSelect");
            attornyMultiSelect.dataSource.data([]);

            var cmbState = $('#cmbState').data("kendoComboBox");
            cmbState.value([]);
            cmbState.dataSource.data([]);

            var cmbCourt = $('#cmbCourt').data("kendoComboBox");
            cmbCourt.value([]);
            cmbCourt.dataSource.data([]);

            $scope.SelectedCountry = $('#cmbCountry').data("kendoComboBox").text();
            BindStates();
        }


        //End ---- Country combobox

        //Start ---- State multiselect
        function BindStates(countryName) {

            $scope.StateDataSource = {
                transport: {
                    read: function (options) {
                        $.ajax({
                            url: GetPremonitionState,
                            data: {
                                iEnvId: _envid,
                                countryName: $scope.SelectedCountry
                            },
                            dataType: "json",
                            success: function (result) {
                                if (result !== null) {

                                    $scope.FilteredData = [];
                                    $scope.SupportDataTables = result;
                                    options.success(result);
                                    //$('#cmbState').data("kendoComboBox").list.width("auto");

                                }
                                else
                                    options.error(null);
                            },
                            error: function (result) {
                                options.error(result);
                            }
                        });
                    }
                }
            };
        }
        $scope.OnChangeState = function () {
            $scope.CaseNumber = null;
            $scope.selectedAttorney = null;
            $scope.SelectedCourt = null;

            $scope.attorneyList = [];
            $('#attorneyHeader').prop("checked", false);
            $('#attorneyitems_listbox').find("li").each(function () {
                if ($(this).find("input").is(":checked") == true)
                    $(this).find("input").trigger("click");
            });
            var attornyMultiSelect = $('#attorneyitems').data("kendoMultiSelect");
            attornyMultiSelect.dataSource.data([]);

            var cmbCourt = $('#cmbCourt').data("kendoComboBox");
            cmbCourt.value([]);
            cmbCourt.dataSource.data([]);

            $scope.SelectedState = $('#cmbState').data("kendoComboBox").text();
            BindCourt();
        }
        //End ---- State multiselect

        //Start ---- Court Combobox
        function BindCourt() {
            $scope.CourtDataSource = {
                transport: {
                    read: function (options) {
                        $.ajax({
                            url: GetPremonitionCourt,
                            contentType: 'application/json; charset=utf-8',
                            type: 'POST',
                            data: JSON.stringify({
                                iEnvId: _envid,
                                countryName: $scope.SelectedCountry,
                                stateName: $scope.SelectedState
                            }),
                            dataType: "json",
                            success: function (result) {
                                if (result !== null) {

                                    $scope.FilteredData = [];
                                    $scope.SupportDataTables = result;
                                    options.success(result);
                                    //$('#cmbCourt').data("kendoComboBox").list.width("auto");

                                }
                                else
                                    options.error(null);
                            },
                            error: function (result) {
                                options.error(result);
                            }
                        });
                    }
                }
            };
        }
        $scope.OnChangeCourt = function () {
            $scope.CaseNumber = null;
            $scope.selectedAttorney = null;

            $scope.attorneyList = [];
            $('#attorneyHeader').prop("checked", false);
            $('#attorneyitems_listbox').find("li").each(function () {
                if ($(this).find("input").is(":checked") == true)
                    $(this).find("input").trigger("click");
            });
            var attornyMultiSelect = $('#attorneyitems').data("kendoMultiSelect");
            attornyMultiSelect.dataSource.data([]);

            $scope.SelectedCourt = $('#cmbCourt').data("kendoComboBox").value();
            //BindAttorney($scope.SelectedCourt);
        }
        //End ---- Court Combobox

        //Start ---- attorney multiselect
        $scope.attorneyList = [];
        $('#attorneyHeader').prop("checked", false);
        $('#attorneyitems_listbox').find("li").each(function () {
            if ($(this).find("input").is(":checked") == true)
                $(this).find("input").trigger("click");
        });
        var attorneyDataSource = new kendo.data.DataSource({

            serverFiltering: true, // <-- this is important to enable server filtering            
            transport: {
                read: {
                    url: GetPremonitionAttorney,
                    dataType: "json",
                    // this callback allows you to add to the request.
                    data: function (e) {

                        // get your widget.
                        let widget = $('#attorneyitems').data('kendoMultiSelect');
                        // get the text input
                        let text = widget.input.val();

                        // what you return here will be in the query string
                        return {
                            courtId: $scope.SelectedCourt,
                            attorneyName: text,
                            iEnvId: _envid,
                            iEmpId: _empid
                        };
                    },
                    success: function (result) {

                        if (result !== null) {

                            $scope.attorneyList = parseJSONVal(result);
                            attorneyMultiSelect.setDataSource($scope.attorneyList);
                            //options.success(parseJSONVal(result));
                        }
                        else
                            options.error(null);
                    },
                    error: function (result) {

                        options.error(result);
                    }
                }
            }
        });

        var attorneyMultiSelect = $("#attorneyitems").kendoMultiSelect({
            autoBind: false,
            dataTextField: "attorney",
            dataValueField: "id",
            minLength: 3,
            placeholder: "Please select court first and then enter atleast 3 characters to search attorney.",
            dataSource: attorneyDataSource,
            //dataBound: function () {
            //    var items = this.ul.find("li");
            //    setTimeout(function () {
            //        checkInputs(items);
            //    });
            //},
            itemTemplate: "<input type='checkbox'/> #:data.attorney#",
            headerTemplate: "<div><input type='checkbox' id='attorneyHeader'><label> Select All</label></div>",
            autoClose: false,
            change: function () {
                var items = this.ul.find("li");
                checkInputs(items);
            }
        }).data("kendoMultiSelect");

        $('#attorneyHeader').click(function () {

            if ($(this).is(':checked')) {
                $('#attorneyitems_listbox').find("li").each(function () {
                    if ($(this).find("input").prop("checked") == false)
                        $(this).trigger("click");
                });
            } else {
                $('#attorneyitems_listbox').find("li").each(function () {

                    if ($(this).find("input").prop("checked") == true)
                        $(this).trigger("click");
                });
            }
        });

        $('#attorneyContainerDiv').keydown(function (e) {
            $("#attorneyHeader").attr("checked", false);
        });

        //End ---- attorney multiselect




        //Start ---- case type multiselect
        $scope.casetypeList = [];
        $('#casetypeHeader').prop("checked", false);
        $('#casetypeitems_listbox').find("li").each(function () {
            if ($(this).find("input").is(":checked") == true)
                $(this).find("input").trigger("click");
        });
        var casetypeDataSource = new kendo.data.DataSource({
            data: $scope.casetypeList
        });

        var casetypeMultiSelect = $("#casetypeitems").kendoMultiSelect({
            autoBind: false,
            dataTextField: "premCaseType",
            dataValueField: "id",
            dataSource: casetypeDataSource,
            dataBound: function () {
                var items = this.ul.find("li");
                setTimeout(function () {
                    checkInputs(items);
                });
            },
            itemTemplate: "<input type='checkbox'/> #:data.premCaseType#",
            headerTemplate: "<div><input type='checkbox' id='casetypeHeader'><label> Select All</label></div>",
            autoClose: false,
            change: function () {
                var items = this.ul.find("li");
                checkInputs(items);



            }
        }).data("kendoMultiSelect");

        $('#casetypeHeader').click(function () {
            if ($(this).is(':checked')) {
                $('#casetypeitems_listbox').find("li").each(function () {
                    if ($(this).find("input").prop("checked") == false)
                        $(this).trigger("click");
                });
            } else {
                $('#casetypeitems_listbox').find("li").each(function () {
                    if ($(this).find("input").prop("checked") == true)
                        $(this).trigger("click");
                });
            }
        });

        $('#casetypeContainerDiv').keydown(function (e) {
            $("#casetypeHeader").attr("checked", false);
        });

        $.ajax({
            url: GetPremonitionCaseType,
            dataType: "json",
            data: {
                iEnvId: _envid
            },
            success: function (result) {
                if (result !== null) {

                    $scope.casetypeList = parseJSONVal(result);
                    casetypeMultiSelect.setDataSource($scope.casetypeList);
                }
                else
                    options.error(null);
            },
            error: function (result) {
                options.error(result);
            }
        });
        //End ---- case type multiselect

        var checkInputs = function (elements) {
            elements.each(function () {
                var element = $(this);
                var input = element.children("input");

                input.prop("checked", element.hasClass("k-state-selected"));
            });
        };


        function parseJSONVal(objList) {
            if (objList !== null) {
                var jsonStr = objList;
                return jsonStr;
            }
            else {
                return [];
            }
        }

        $scope.GridSortData = [
            { key: "CaseType", Value: "CaseType" },
            { key: "Location", Value: "Location" },
            { key: "Attorney", Value: "Attorney" },
            { key: "Outlook", Value: "Outlook" },
            { key: "Details", Value: "Details" },
            { key: "type", Value: "type" }
        ];

        $scope.sortOrderData = "";

        function sortColumn(sortData) {

            var sortingType = "";
            if (sortData.length !== 0) {
                for (var i = 0; i <= $scope.GridSortData.length - 1; i++) {
                    if ($scope.GridSortData[i].key === sortData[0].field) {
                        $scope.value = $scope.GridSortData[i].Value;
                        break;
                    }
                }
                if (sortData[0].dir == 'desc') {
                    sortingType = 'descending';
                }
                $scope.sortOrderData = $scope.value + " " + sortingType + '';

            }
        }

        function filterColumn(filterData) {

            $scope.Datafilter = "";
            $scope.gridFilterColumn = "";
            $scope.gridFilterData = [];
            var concatAnd = "";
            if (filterData.length !== 0) {
                for (var j = 0; j <= filterData.length - 1; j++) {
                    for (var i = 0; i <= $scope.GridSortData.length - 1; i++) {
                        if ($scope.GridSortData[i].key === filterData[j].field) {
                            if (filterData[j].operator === "eq") {
                                //$scope.Datafilter = $scope.GridSortData[i].Value + ' like ' + "'" + filterData[j].value + "'";
                                $scope.FilterColumn = $scope.GridSortData[i].Value + '.Equals(@' + j + ')';
                                $scope.Datafilter = filterData[j].value;

                            }
                            else if (filterData[j].operator === "neq") {
                                //$scope.Datafilter = $scope.GridSortData[i].Value + ' not like ' + "'" + filterData[j].value + "'";
                                $scope.FilterColumn = '!' + $scope.GridSortData[i].Value + '.Equals(@' + j + ')';
                                $scope.Datafilter = filterData[j].value;
                            }
                            else if (filterData[j].operator === "startswith") {
                                //$scope.Datafilter = $scope.GridSortData[i].Value + ' like ' + "'" + filterData[j].value + "%'";
                                $scope.FilterColumn = $scope.GridSortData[i].Value + '.StartsWith(@' + j + ')';
                                $scope.Datafilter = filterData[j].value;
                            }
                            else if (filterData[j].operator === "endswith") {
                                //$scope.Datafilter = $scope.GridSortData[i].Value + ' like' + "'%" + filterData[j].value + "'";
                                $scope.FilterColumn = $scope.GridSortData[i].Value + '.EndsWith(@' + j + ')';
                                $scope.Datafilter = filterData[j].value;
                            }
                            else if (filterData[j].operator === "contains") {
                                //$scope.Datafilter = $scope.GridSortData[i].Value + ' like' + "'%" + filterData[j].value + "%'";
                                $scope.FilterColumn = $scope.GridSortData[i].Value + '.Contains(@' + j + ')';
                                $scope.Datafilter = filterData[j].value;
                            }
                            else if (filterData[j].operator === "doesnotcontain") {
                                //$scope.Datafilter = $scope.GridSortData[i].Value + ' not like' + "'%" + +filterData[j].value + "%'";
                                $scope.FilterColumn = '!' + $scope.GridSortData[i].Value + '.Contains(@' + j + ')';
                                $scope.Datafilter = filterData[j].value;
                            }
                            break;
                        }
                    }
                    if (filterData.length > 1) {
                        concatAnd = " and "
                    }
                    if (j == filterData.length - 1) {
                        concatAnd = "";
                    }
                    //$scope.gridFilterData += $scope.Datafilter + " and ";
                    $scope.gridFilterColumn += $scope.FilterColumn + concatAnd;
                    $scope.gridFilterData.push($scope.Datafilter)
                }
            }
        }

        $scope.LegalDataAnayticsGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Legal Data Grid Export', 'LegalDataAnayticsGrid'));
        $scope.gridData = {
            PageNumber: 1,
            TotalRecordToFetch: $scope.LegalDataAnayticsGridOptions.pageable.pageSize
        };
        function BindLegalDataAnalyticDataSource() {
            $scope.LegalDataAnayticsDataSource = new kendo.data.DataSource({
                transport: {
                    read: function (options) {

                        async: false,
                        $scope.gridData.PageNumber = options.data.page;
                        $scope.gridData.TotalRecordToFetch = parseInt(options.data.pageSize);

                        $scope.gridFilterData = "";

                        if (options.data.sort !== undefined && options.data.sort.length !== 0) {
                            sortColumn(options.data.sort);
                        }

                        if (options.data.filter !== undefined && options.data.filter !== null && options.data.filter.filters.length !== 0) {
                            filterColumn(options.data.filter.filters);
                        }

                        casetypeMultiSelect.dataSource.filter({});
                        var selectedCaseType = [];
                        selectedCaseType = casetypeMultiSelect.value();

                        var selectedCaseTypeArrayLength = selectedCaseType.length;
                        $scope.selectedCaseType = "";
                        $.each(selectedCaseType, function (index, value) {
                            if (index == (selectedCaseTypeArrayLength - 1)) {
                                $scope.selectedCaseType += value;
                            }
                            else {
                                $scope.selectedCaseType += value + "|";
                            }

                        });

                        var multi = $("#attorneyitems").getKendoMultiSelect();
                        var multiDataItemsAttorney = $("#attorneyitems").getKendoMultiSelect().dataItems();
                        $scope.PremonitionAttorneyVM = [];

                        for (var i = 0; i < multiDataItemsAttorney.length; i += 1) {
                            var currentAttorney = multiDataItemsAttorney[i];

                            $scope.PremonitionAttorneyVM.push({
                                id: currentAttorney.id,
                                attorney: currentAttorney.attorney

                            })
                        }

                        var courtId = $scope.SelectedCourt === undefined ? "" : $scope.SelectedCourt;
                        $scope.selectedAttorney = "";
                        if (courtId != "" && courtId != null) {

                            //attorneyMultiSelect.dataSource.filter({});
                            var selectedAttorney = [];
                            selectedAttorney = attorneyMultiSelect.value();

                            var selectedAttorneyArrayLength = selectedAttorney.length;
                            $.each(selectedAttorney, function (index, value) {
                                if (index == (selectedAttorneyArrayLength - 1)) {
                                    $scope.selectedAttorney += value;
                                }
                                else {
                                    $scope.selectedAttorney += value + "|";
                                }

                            });
                        }

                        $scope.premonitionParamVM = {
                            iEnvId: _envid,
                            //iEmpId: _empid,
                            country: ($scope.SelectedCountry === undefined ? "" : $scope.SelectedCountry),
                            state: ($scope.SelectedState === undefined ? "" : $scope.SelectedState),
                            case_number: ($scope.CaseNumber === undefined ? "" : $scope.CaseNumber),
                            attorney: ($scope.selectedAttorney === undefined ? "" : $scope.selectedAttorney),
                            court_id: ($scope.SelectedCourt === undefined ? "" : $scope.SelectedCourt),
                            case_type: ($scope.selectedCaseType === undefined ? "" : $scope.selectedCaseType),
                            type: ($('#cmbType').data("kendoComboBox").text() === undefined ? "" : $('#cmbType').data("kendoComboBox").text()),
                            attorneyList: $scope.PremonitionAttorneyVM,
                            PageNumber: $scope.gridData.PageNumber,
                            TotalRecordToFetch: $scope.gridData.TotalRecordToFetch,
                            sortOrder: $scope.sortOrderData,
                            filterData: $scope.gridFilterData,
                            iEmpId: _empid

                        };

                        $.ajax({
                            url: GetSearchedLegalData,
                            //dataType: "json",
                            //contentType: "application/json; charset=utf-8",
                            method: "POST",
                            data: $scope.premonitionParamVM,
                            //async: false,
                            cache: false,
                            success: function (result) {
                                options.success(result);
                            },
                            error: function (result) {

                            }
                        });
                    }
                },
                pageSize: $scope.LegalDataAnayticsGridOptions.pageable.pageSize,
                autoBind: false,
                serverPaging: true,
                serverSorting: true,
                serverFiltering: true,
                schema: {
                    model: {
                        id: "",
                        fields: {
                            CaseType: { editable: false, nullable: false },
                            Location: { editable: false, nullable: false },
                            Attorney: { editable: false, nullable: false },
                            Outlook: { editable: false, nullable: false },
                            Details: { editable: false, nullable: false },
                            type: { editable: false, nullable: false },
                            TotalRecordsCount: { type: "number" }
                        }
                    },
                    total: function (response) {
                        if (response.length === 0) {
                            return 0;
                        }
                        else {
                            return response[0].TotalRecordsCount;
                        }
                    }
                }
            });
        }
        //var kendoGrid = $("#LegalDataAnayticsGrid").data("kendoGrid");

        $scope.loadLegalDataAnalyticsGrid = function () {

            $("#LegalDataAnayticsGrid").show();
            BindLegalDataAnalyticDataSource();
            legalDataGrid.setDataSource($scope.LegalDataAnayticsDataSource);
            //$scope.LegalDataAnayticsDataSource.read();
            //var grid = $("#LegalDataAnayticsGrid").data("kendoGrid");
            //grid.dataSource.page(1);
        };
        var legalDataGrid = $("#LegalDataAnayticsGrid").kendoGrid({
            //async: false,
            autoBind: true,
            dataSource: $scope.LegalDataAnayticsDataSource,
            sortable: $scope.LegalDataAnayticsGridOptions.sortable,
            pageable: $scope.LegalDataAnayticsGridOptions.pageable,
            resizable: $scope.LegalDataAnayticsGridOptions.resizable,
            columnMenu: $scope.LegalDataAnayticsGridOptions.columnMenu,
            selectable: $scope.LegalDataAnayticsGridOptions.selectable,
            scrollable: $scope.LegalDataAnayticsGridOptions.scrollable,
            groupable: true,
            reorderable: $scope.LegalDataAnayticsGridOptions.reorderable,
            filterable: $scope.LegalDataAnayticsGridOptions.filterable,
            columnMenuInit: $scope.LegalDataAnayticsGridOptions.columnMenuInit,
            dataBound: function (e) {

                commonLssService.CheckGrid('LSS Legal Data Analytics Grid Export', 'LegalDataAnayticsGrid');

            },
            columns: [
                { field: "CaseType", title: "Case Type" },
                { field: "Location", title: "Location" },
                { field: "Attorney", title: "Attorney" },
                { field: "Outlook", title: "Outlook", template: '<span class="outlook-circle" style="background-color: #=Outlook#"></span>' },
                { field: "Details", title: "Details" },
                { field: "type", title: "Type" }
            ]
        }).data("kendoGrid");

        $scope.clearFilter = function () {

            $scope.CaseNumber = null;
            $scope.SelectedCountry = null;
            $scope.SelectedState = null;
            $scope.selectedAttorney = null;
            $scope.SelectedCourt = null;
            $scope.selectedCaseType = null;
            $scope.PremonitionAttorneyVM =[];
            $scope.sortOrderData = null;
            $scope.gridFilterData =null;
            $scope.gridFilterColumn =null;

            $scope.attorneyList = [];

            $('#attorneyHeader').prop("checked", false);
            $('#attorneyitems_listbox').find("li").each(function () {
                if ($(this).find("input").is(":checked") == true)
                    $(this).find("input").trigger("click");
            });
            var attornyMultiSelect = $('#attorneyitems').data("kendoMultiSelect");
            attornyMultiSelect.dataSource.data([]);

            $scope.casetypeList = [];
            $('#casetypeHeader').prop("checked", false);
            $('#casetypeitems_listbox').find("li").each(function () {
                if ($(this).find("input").is(":checked") == true)
                    $(this).find("input").trigger("click");
            });

            var cmbCountry = $('#cmbCountry').data("kendoComboBox");
            cmbCountry.value([]);

            var cmbState = $('#cmbState').data("kendoComboBox");
            cmbState.value([]);
            cmbState.dataSource.data([]);

            var cmbCourt = $('#cmbCourt').data("kendoComboBox");
            cmbCourt.value([]);
            cmbCourt.dataSource.data([]);

            var cmbType = $('#cmbType').data("kendoComboBox").select("Plaintiff");
            $("#LegalDataAnayticsGrid").data("kendoGrid").dataSource.data([]);
            $("#LegalDataAnayticsGrid").hide();
        };
    });
}]);