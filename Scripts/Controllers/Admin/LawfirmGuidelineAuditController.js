lssMvcApp.controllerProvider.register("LawFirmGuidelineAuditCtrl", ['$scope', '$controller', '$http', '$compile', 'commonLssService', function ($scope, $controller, $http, $compile, commonLssService) {

    updateTokens();
    commonLssService.setTitle("Law firm Guideline Audit");
    $scope.$on("$locationChangeStart", function (event) {
        if (typeof ($scope.frmLFGuidelineAudit) != 'undefined')
            confirmLeavePage(event, $scope.frmLFGuidelineAudit.$dirty, commonLssService.getTarget())
    });

    var profileData = localStorageService.get("userProfileData");
    $scope.ShowGrid = false;
    $scope.isGroupingShowed = false;
    SetFocus('BeginsWith', 500, 1);
    $scope.Labels = commonLssService.getCurrentLabels();
    $scope.SearchFillterLawFirmDataSource = {
        transport: {
            read: function (options) {
                $.ajax({
                    url: lawfirmAPI,
                    data: {
                        envID: profileData.EnvId,
                        companyID: profileData.CompanyId,
                        companyCode: profileData.CompanyTypeCode
                    },
                    dataType: "json",
                    success: function (result) {
                        options.success(result);
                        $('#LawFirmComboBox').data("kendoComboBox").list.width("auto");
                        $('#LawFirmComboBox').data("kendoComboBox").bind('change', $scope.LawFirmComboBoxOnChange);
                    },
                    error: function (result) {
                        options.error(result);
                    }
                });
            }
        }
    };
    $scope.LawFirmComboBoxOnChange = function () {
        var LawfirmComboBox = $('#LawFirmComboBox').data("kendoComboBox");
        var companyID = LawfirmComboBox.value();
        if (companyID == 0) {
            $('#OfficeComboBox').data("kendoComboBox").setDataSource();
            $('#OfficeComboBox').data("kendoComboBox").dataSource.add({
                Office: "Must Select Law Firm First", OfficeID: "0"
            });
            $('#OfficeComboBox').data("kendoComboBox").select(0);
        }
        else {
            var dataSource = new kendo.data.DataSource({
                transport: {
                    read: function (options) {
                        $.ajax({
                            url: lawfirmOfficeAPI,
                            data: {
                                EnvID: profileData.EnvId,
                                DivID: companyID,
                                EmpCode: profileData.EmployeeId
                            },
                            dataType: "json",
                            success: function (result) {
                                result.unshift({
                                    "OfficeID": "0", "Office": "No Selection"
                                });
                                options.success(result);
                            },
                            error: function (result) {
                                options.error(result);
                            }
                        });
                    }
                }
            });
            $('#OfficeComboBox').data("kendoComboBox").setDataSource(dataSource);
            $('#OfficeComboBox').data("kendoComboBox").input.attr("placeholder", "No Selection");
            $('#OfficeComboBox').data("kendoComboBox").value("0");
        }

    }

    var data = [{ text: "", value: "0" }, { text: "Yes", value: "Y" }, { text: "No", value: "N" }];

    $("#IsAcceptedComboBox").kendoDropDownList({
        dataTextField: "text",
        dataValueField: "value",
        dataSource: data,
        index: 0
    });
    $scope.SearchIsAcceptedDataSource = {
        transport: {
            read: function (options) {
                options.success(JSON.stringify({ data }));
            }
        }
    };
    $scope.LoadGuidelineAudit = function () {
        $scope.ShowGrid = true;
        localStorageService.add("cDirty", 'false');
        $scope.LoadGuidelineAuditGrid.read();
        $scope.grdLFGuidelineAuditOptions.autoBind = true;
        $scope.grdLFGuidelineAudit.setDataSource($scope.LoadGuidelineAuditGrid);
        $scope.grdLFGuidelineAudit.dataSource.page(1);
    }

    $scope.ClearSearch = function () {
        $('#LawFirmComboBox').data("kendoComboBox").select(-1);
        $('#LawFirmComboBox').data("kendoComboBox").value("");
        $scope.LawFirmComboBoxOnChange();
        $("#firstname").val("");
        $("#lastname").val("");
        $("#userid").val("");
        $('#IsAcceptedComboBox').data("kendoDropDownList").select(0);
        $('#IsAcceptedComboBox').data("kendoDropDownList").value("")
    }

    $scope.grdLFGuidelineAuditOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS ClaimList Grid Export', 'grdLFGuidelineAudit'));

    $scope.LoadGuidelineAuditGrid = new kendo.data.DataSource({
        transport: {
            read: function (options) {
                var lawFirm = $('#LawFirmComboBox').data("kendoComboBox").value();
                var office = $('#OfficeComboBox').data("kendoComboBox").value();
                var IsAccepted = $('#IsAcceptedComboBox').data("kendoDropDownList").value()
                if (typeof lawFirm === 'undefined' || lawFirm === '' || lawFirm === '0')
                    lawFirm = 0;
                if (typeof office === 'undefined' || office === '' || office === '0')
                    office = 0;
                if (typeof IsAccepted === 'undefined' || IsAccepted === '' || IsAccepted === '0')
                    IsAccepted = 0;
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
                    url: getAllGuidelineAcceptanceDetailsAPI,
                    dataType: "json",
                    type: 'POST',
                    contentType: "application/json",
                    data: JSON.stringify({
                        iEnvId: profileData.EnvId,
                        iLawFirmId: lawFirm,
                        iOfficeId: office,
                        sFirstName: EscapeSpecialChars($("#firstname").val()),
                        sLastName: EscapeSpecialChars($("#lastname").val()),
                        sOrderBy: $scope.sortOrderData == "" ? "DEFAULT ASC" : $scope.sortOrderData,
                        sUserId: EscapeSpecialChars($("#userid").val()),
                        sIsAccepted: IsAccepted,
                        iFirstRowNum: options.data.skip + 1,
                        iLastRowNum: options.data.skip + options.data.take,
                        GridFilter: $scope.filterData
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
        pageSize: $scope.grdLFGuidelineAuditOptions.pageable.pageSize,
        schema: {
            model: {
                id: "",
                fields: {
                    Guideline_Accepted_Id: { editable: false, nullable: false },
                    Guideline_Id: { editable: false, nullable: true },
                    GuidelineAccepted: { editable: false, nullable: true, type: "string" },
                    AdditionalDocuments: { editable: false, nullable: true, type: "string" },
                    UserId: { editable: false, nullable: true, type: "string" },
                    EmployeeName: { editable: false, nullable: true, type: "string" },
                    CompanyId: { editable: false, nullable: true },
                    CompanyName: { editable: false, nullable: true, type: "string" },
                    OfficeId: { editable: false, nullable: true },
                    OfficeName: { editable: false, nullable: true, type: "string" }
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
                    gridFilter.push({ field: fieldName, operators: fValue['operator'], value: fValue['value'] })
                });
                return gridFilter;
            }
        }
        return null;
    };
    $scope.GetGridFieldName = function (field) {
        switch (field) {
            case 'CompanyName':
                return 'company_name';
            case 'OfficeName':
                return 'office_name';
            case 'EmployeeName':
                return 'e.last_name';
            case 'UserId':
                return 'e.USERID';
            case 'GuidelineAccepted':
                return 'LFGA.LF_GUIDELINE_ACCEPTED';
        }
    }

    $scope.GridSortData = [{
        key: "CompanyName", Value: "company_name"
    }, {
        key: "OfficeName", Value: "office_name"
    }, {
        key: "EmployeeName", Value: "employee_name"
    }, {
        key: "UserId", Value: "USERID"
    }, {
        key: "GuidelineAccepted", Value: "LFGA.LF_GUIDELINE_ACCEPTED"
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
            $scope.sortOrderData = $scope.value + " " + sortData[0].dir + '';
        }
    }

    $scope.grdLFGuidelineAuditOptions.dataSource = $scope.LoadGuidelineAuditGrid;

    $scope.grdLFGuidelineAuditOptions.columns = [{
        field: "CompanyName", title: $scope.Labels.lblCompanyName, minScreenWidth: mobileWidth
    }, {
        field: "OfficeName", title: $scope.Labels.lblOfficeName, minScreenWidth: mobileWidth
    },
    { field: "EmployeeName", title: $scope.Labels.lblUserName, minScreenWidth: mobileWidth },
    {
        field: "UserId", title: $scope.Labels.lblUserId, minScreenWidth: mobileWidth
    },
    {
        field: "GuidelineAccepted", title: $scope.Labels.lblGuidelineAccepted, minScreenWidth: mobileWidth
    },
    { field: "AdditionalDocuments", title: $scope.Labels.lblAdditionalDocuments, minScreenWidth: mobileWidth, filterable: false, template: '#if(AdditionalDocuments !== "No"){# <a href="##" ng-click="showAdditionalDocsList(#=Guideline_Accepted_Id#)">#=AdditionalDocuments#</a>#} else {# <span>#=AdditionalDocuments#</span>  #} #' }
    ];

    $scope.grdLFGuidelineAuditOptions.autoBind = false;
    $scope.grdLFGuidelineAuditOptions.editable = "inline";


    $scope.showAdditionalDocsList = function (guidelineAcceptedId) {
        setTimeout(function () {
            var params = {
                "GuidelineAcceptedId": guidelineAcceptedId
            };
            var wHeight = 530;
            commonLssService.setPopupParameters(params);
            var _url = returnAppUrl(true) + "/Views/Admin/LawFirmContract/LawFirmGuideAdditionalDocs.html?POPUP=true";
            commonLssService.showInModalWindow($("#dialogAddDocs"), $scope.dialogAddDocs, $scope.Labels.lblAdditionalDocTitle, _url, $(window).width() - 850 + "px", $(window).height() - wHeight + "px", null, $scope.onAddDocsPopupClose);
        });
    }

    $scope.onAddDocsPopupClose = function () {
        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
    }
    $('#GuidelineAuditDiv').bind('keydown', function (e) {
        if (e.target.id == "" && (e.keyCode == 13 || e.charCode == 13 || e.which == 13)) {
            e.preventDefault();
            $scope.LoadGuidelineAuditGrid.read();
        }
    });
    $scope.adjustGridWidth = function () {
        var grid = $("#grdLFGuidelineAudit").data("kendoGrid");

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
