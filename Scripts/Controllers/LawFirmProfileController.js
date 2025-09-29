lssMvcApp.controllerProvider.register("LawFirmProfileCtrl", ['$scope', '$timeout', '$controller', 'commonLssService', 'lssAPIFactory', '$filter', function ($scope, $timeout, $controller, commonLssService, lssAPIFactory, $filter) {
    updateTokens();


    commonLssService.setTitle("Lawfirm Profile");
    $scope.$on("$locationChangeStart", function (event) {
        if (typeof ($scope.frmLawfirmProfile) != 'undefined')
            confirmLeavePage(event, $scope.frmLawfirmProfile.$dirty, commonLssService.getTarget())
    });
    var tkcRes = [];
    profileData = localStorageService.get("userProfileData");
    //$scope.Labels = GetScreenLocalizationLabels("LawFirmProfile");
    $scope.Labels = commonLssService.getCurrentLabels();
    var searchDirScope = $scope.$new();
    var searchDirController = $controller('SearchDirCtrl', {
        $scope: searchDirScope
    });
    $scope.RequiredFields = GetScreenRequiredFieldsLabels("LawFirmProfile");
    $scope.listViewTemplateLawFirmOffice = $("#templateLawFirmOffice").html();
    $scope.isLawFirm = localStorageService.get("userProfileData").CompanyTypeCode == 'L';
    $scope.expandedLawyerRow = null;
    var preventActionFirmPrac = false;
    $scope.expandedEmployeeID = 0;
    //$("#tabstrip").kendoTabStrip({
    //    select: onSelect
    //});

    $scope.onSelectOffice = function (e) {
        localStorageService.add("cDirty", 'false');
        if (localStorageService.get("cDirty") == 'true') {
            e.preventDefault();
            e.stopPropagation();
            bootbox.dialog({
                message: "Are you sure you want to leave?",
                title: "Legal Solutions Suite",
                buttons: {
                    Yes: {
                        label: CommonLabels.Yes,
                        callback: function () {
                            localStorageService.add("cDirty", 'false');
                            $("#tOffice").click();
                        }
                    },
                    No: {
                        label: CommonLabels.No,
                        callback: function () {
                            localStorageService.add("cDirty", 'true');
                        }
                    }
                }
            });
        }

    }
    $scope.onSelectPrac = function (e) {
        localStorageService.add("cDirty", 'false');
        if (localStorageService.get("cDirty") == 'true') {
            e.preventDefault();
            e.stopPropagation();
            bootbox.dialog({
                message: "Are you sure you want to leave?",
                title: "Legal Solutions Suite",
                buttons: {
                    Yes: {
                        label: CommonLabels.Yes,
                        callback: function () {
                            localStorageService.add("cDirty", 'false');
                            $("#tPrac").click();
                        }
                    },
                    No: {
                        label: CommonLabels.No,
                        callback: function () {
                            localStorageService.add("cDirty", 'true');
                        }
                    }
                }
            });
        }
    }
    $scope.onSelectClient = function (e) {
        localStorageService.add("cDirty", 'false');
        if (localStorageService.get("cDirty") == 'true') {
            e.preventDefault();
            e.stopPropagation();
            bootbox.dialog({
                message: "Are you sure you want to leave?",
                title: "Legal Solutions Suite",
                buttons: {
                    Yes: {
                        label: CommonLabels.Yes,
                        callback: function () {
                            localStorageService.add("cDirty", 'false');
                            //fnLawFirmListViewClosing();
                            $("#tClient").click();
                        }
                    },
                    No: {
                        label: CommonLabels.No,
                        callback: function () {
                            localStorageService.add("cDirty", 'true');
                        }
                    }
                }
            });
        }
    }
    $scope.listViewTemplateLawFirmPractice = $("#templatePracticeArea").html();

    $scope.lawFirmClientRefGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Assigned LawFirm Client Reference Grid Export', 'lawFirmClientRefGrid'));

    $scope.btnSDisable = false;
    $scope.btnADisable = true;
    var inputData = {
        iEnvId: profileData.EnvId,
        iFirmId: profileData.CompanyId
    };

    var ofcGridOptions = function (gridName) {
        var grdOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS ' + gridName + ' Export', gridName));
        grdOptions.autoBind = true; grdOptions.groupable = true;
        if (gridName != 'firmPracticeGrid')
            grdOptions.pageable = { pageSize: 10, buttonCount: 3, input: false, refresh: true };
        grdOptions.height = 150;
        grdOptions.selectable = gridName == 'firmPracticeGrid' ? false : true;
        return grdOptions;
    };

    $scope.LawFirmOfficeSource = new kendo.data.DataSource({
        type: "json",
        transport: {
            read: function (options) {
                $.ajax({
                    url: getLawFrmProfileInfoAPI,
                    data: inputData,
                    dataType: "json",
                    success: function (result) {
                        $scope.LawFirmInfo = result.LawFirmInfoVM[0];
                        $scope.LawFirmOffice = result.LawFirmOfficeInfoVM[0];
                        $scope.LawFirmOfficeDS = result.LawFirmOfficeInfoVM;
                        $scope.LawFirmTimeKeeperDS = result.LawFirmTimeKeeperVM;
                        $timeout($scope.PageContentLoaded);
                        options.success(result.LawFirmInfoVM);
                    },
                    error: function (result) {
                        options.error(result);
                    }
                });
            }
        }
    });


    $scope.PrimaryContactsSource = new kendo.data.DataSource({
        type: "json",
        transport: {
            read: function (options) {
                lssAPIFactory.lssAPIConnect('GET', getPrimaryContactsAPI,
                    {
                        iEnvId: profileData.EnvId,
                        iFirmId: profileData.CompanyId
                    })
                    .success(function (result) {
                        options.success(result);
                    })
                    .error(function (result) {
                        options.error(result);
                    });
            }
        }
    });


    $scope.FirmProfCategoriesSource = new kendo.data.DataSource({
        type: "json",
        transport: {
            read: function (options) {
                $.ajax({
                    url: getFirmProfCategoriesAPI,
                    data: {
                        iEnvId: profileData.EnvId,
                        FirmId: profileData.CompanyId
                    },
                    cache: false,
                    dataType: "json",
                    async: false,
                    success: function (result) {
                        if (result.length > 0) {
                            $scope.FirmProfData = result;
                            options.success(result);
                        }
                        else {
                            $scope.FirmProfData = [{ Partners_NBR: 0, Counsel_NBR: 0, Associates_NBR: 0, ParaLegals_NBR: 0, Total_Prof_NBR: 0 }]
                            options.success($scope.FirmProfData);
                        }
                    },
                    error: function (result) {
                        options.error(result);
                    }
                })
            }
        }
    });

    $scope.txtChangeEvent = function (item) {
        if ($scope.FirmProfData[0].Partners_NBR == "") $scope.FirmProfData[0].Partners_NBR = 0;
        if ($scope.FirmProfData[0].Counsel_NBR == "") $scope.FirmProfData[0].Counsel_NBR = 0;
        if ($scope.FirmProfData[0].Associates_NBR == "") $scope.FirmProfData[0].Associates_NBR = 0;
        if ($scope.FirmProfData[0].ParaLegals_NBR == "") $scope.FirmProfData[0].ParaLegals_NBR = 0;
        $scope.FirmProfData[0].Total_Prof_NBR = parseInt($scope.FirmProfData[0].Partners_NBR) + parseInt($scope.FirmProfData[0].Counsel_NBR) + parseInt($scope.FirmProfData[0].Associates_NBR) + parseInt($scope.FirmProfData[0].ParaLegals_NBR);
    }

    $scope.FirmPracticeGridOptions = ofcGridOptions('firmPracticeGrid');
    $scope.FirmPracticeAreaGridSource = new kendo.data.DataSource({
        type: "json",
        transport: {
            read: function (options) {
                lssAPIFactory.lssAPIConnect('GET', getFirmPracticeAreaAPI,
                    {
                        iEnvId: profileData.EnvId,
                        FirmId: profileData.CompanyId,
                        EmpId: profileData.EmployeeId
                    })
                    .success(function (result) {
                        options.success(result);
                    })
                    .error(function (result) {
                        options.error(result);
                    });
            }, create: function (options) {
                preventActionFirmPrac = false;
                var PrimaryContact = parseInt($("#lblContact").val() == "" ? 0 : $("#lblContact").val())
                $.ajax({
                    url: InsertFirmPracAreaAPI,
                    cache: false,
                    dataType: "json",
                    async: false,
                    data: {
                        iEnvId: profileData.EnvId,
                        iFirmId: profileData.CompanyId,
                        itypeOfLawId: parseInt(options.data.TYPE_OF_LAW_DESC),
                        firmPct: parseInt(options.data.FIRM_PCT),
                        iPContact: PrimaryContact,
                        lastUpdatedBy: profileData.EmployeeId
                    },
                    success: function (result) {
                        localStorageService.add("cDirty", 'false');
                        if (result == 0) {
                            $scope.FirmPracticeAreaGridSource.read();
                        }
                        else if (result == 1) {
                            showLssMessage($scope.Labels.LegalSolutionsSuite, $scope.Labels.FrmPracValidMsg);
                        }
                        else if (result == 2) {
                            showLssMessage($scope.Labels.LegalSolutionsSuite, $scope.Labels.MainGrdMsg);
                        }
                    },
                    error: function (result) {
                        options.error(result);
                    }
                });
            },
            update: function (options) {
                preventActionFirmPrac = false;
                var TypeOfLawFirmID = parseInt($("#TYPE_OF_LAW_ID").data("kendoComboBox").value());
                var PrimaryContact = parseInt($("#lblContact").val() == "" ? 0 : $("#lblContact").val())
                $.ajax({
                    url: UpdateFirmPracAreaAPI,
                    cache: false,
                    dataType: "json",
                    async: false,
                    data: {
                        iEnvId: profileData.EnvId,
                        iFirmId: profileData.CompanyId,//FIRM_ID
                        itypeOfLawId: parseInt(options.data.TYPE_OF_LAW_ID),//options.data.TYPE_OF_LAW_ID,
                        firmPct: parseInt(options.data.FIRM_PCT),//35.00,//options.data.FIRM_PCT,
                        iPContact: PrimaryContact,
                        lastUpdatedBy: profileData.EmployeeId
                    },
                    success: function (result) {
                        localStorageService.add("cDirty", 'false');
                        if (result == 0) {
                            $scope.FirmPracticeAreaGridSource.read();
                        }
                        else if (result == 1) {
                            showLssMessage($scope.Labels.LegalSolutionsSuite, $scope.Labels.FrmPracValidMsg);
                        }
                        else if (result == 2) {
                            showLssMessage($scope.Labels.LegalSolutionsSuite, $scope.Labels.MainGrdMsg);
                        }
                    },
                    error: function (result) {
                        options.error(result);
                    }
                });
            }
        },
        pageSize: $scope.FirmPracticeGridOptions.pageable.pageSize,
        schema: {
            model: {
                id: "TYPE_OF_LAW_ID",
                fields: {
                    TYPE_OF_LAW_DESC: { type: "string" },
                    FIRM_PCT: { type: "number", validation: { required: { message: $scope.Labels.FrmPracReqMsg }, min: 1 } }
                }
            }
        },
        requestStart: function (e) { //prevent grid navigation
            if (preventActionFirmPrac) {
                e.preventDefault();
            }
        }
    });
    //LawFirmType Datasources used for comboBoxes in the Filter div
    $scope.SearchLawPracticeTypeDataSource = {
        type: "json",
        transport: {
            read: function (options) {
                $.ajax({
                    url: getLkUpPracticeAreasAPI,
                    data: {
                        iEnvId: localStorageService.get("userProfileData").EnvId
                    },
                    dataType: "json",
                    success: function (result) {
                        options.success(result);
                    },
                    error: function (result) {
                        options.error(result);
                    }
                });
            }
        }
    };
    function FirmPracticeDropDownEditor(container, options) {
        $('<input name="TYPE_OF_LAW_DESC" id="TYPE_OF_LAW_ID" required data-required-msg="' + $scope.Labels.FrmPracAreaValidMsg + '" data-text-field="Description" data-value-field="Id" data-bind="value:' + options.field + '"/>')
            .appendTo(container)
            .kendoComboBox({
                autoBind: true,
                dataTextField: "Description",
                dataValueField: "Id",
                dataSource: $scope.SearchLawPracticeTypeDataSource,
                placeholder: "Select an item...",
                enable: options.model.TYPE_OF_LAW_ID == ''
            });
        var tooltipElement = $('<span class="k-invalid-msg" data-for="' + options.field + '"></span>');
        tooltipElement.appendTo(container);
    }
    $scope.FirmPracticeGridOptions.height = 285;
    $scope.FirmPracticeGridOptions.columns = [
           { field: "TYPE_OF_LAW_DESC", title: $scope.Labels.PracticeAreasTypeofLaw, editor: FirmPracticeDropDownEditor },
           { field: "FIRM_PCT", title: $scope.Labels.FrmPracPerFirm, format: "{0:n0}", width: "20%" },
           { field: "EMPLOYEE_ID", title: "Employee Id", hidden: true, menu: false },
           { field: "FULL_NAME", title: $scope.Labels.FrmPracPrimaryCon, editor: $('#templatePrimaryContact').html() },
           { command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }, { imageClass: "k-icon k-delete", click: FirmPracticeGridOptionsremove, text: " " }], title: "", width: "100px" }];

    $scope.SearchDirectory = function (catCode, boundId, boundLabel) {
        $scope.directoryCompany = $scope.CompanyName;
        $scope.directoryCategoryCode = catCode;
        $scope.boundId = boundId;
        $scope.boundLabel = boundLabel;

        $("#directoryWindow").html("");
        $scope.directoryWindow.unbind("activate");
        $scope.directoryWindow.refresh({
            url: "Views/Common/SearchDirectory/SearchDirectoryTemplate.htm"
        });

        $scope.directoryWindow.title("Directory Search");
        $scope.directoryWindow.bind("activate", $scope.OpenDirectorySearch);
        $scope.directoryWindow.open().center();
    }

    $scope.OpenDirectorySearch = function () {
        searchDirScope.Open(true, $scope.directoryCategoryCode !== '');
    }

    searchDirScope.$on('employee-assigned', function (event, employeeObj) {
        $("#lblContact").val(employeeObj.employeeId);
        if (employeeObj.employeeName.trim() === ',')
            $("#txtcontact").val(employeeObj.companyName);
        else
            $("#txtcontact").val(employeeObj.employeeName);
        $("#txtcontact").focus();
        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
        $scope.directoryWindow.close();
        $scope.ClientReferencValidate();
    });

    $scope.UnAssignContact = function () {
        $("#lblContact").val(0);
        $("#txtcontact").val("");
        if ($scope.$root && $scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
    }
    $scope.FirmPracticeGridOptions.editable = {
        mode: "inline",
        confirmation: false
    };
    $scope.FirmPracticeGridOptions.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];
    $scope.FirmPracticeGridOptions.dataBound = function (e) {
        $("#firmPracticeGrid tbody tr .k-grid-edit").each(function () {
            var currentDataItem = $("#firmPracticeGrid").data("kendoGrid").dataItem($(this).closest("tr"));
            //Check in the current dataItem if the row is editable
            if (currentDataItem.TYPE_OF_LAW_DESC == 'Other') {
                $(this).remove();
            }
        });
        preventActionFirmPrac = false;
        commonLssService.CheckGrid('LSS Firm Practice Area Grid Export', 'firmPracticeGrid');
    }

    $scope.FirmPracticeGridOptions.edit = function (e) {
        e.model.dirty = true;
        preventActionFirmPrac = true;
        if (e.model.isNew() != true) {
            $("#lblContact").val(e.model.EMPLOYEE_ID);
            $("#txtcontact").val(e.model.FULL_NAME);
        }
    }

    $scope.FirmPracticeGridOptions.saveChanges = function () {
        preventActionFirmPrac = false;
    };
    $scope.FirmPracticeGridOptions.cancel = function () {
        preventActionFirmPrac = false;
    };

    function FirmPracticeGridOptionsremove(e) {
        if (e !== undefined)
            e.preventDefault();
        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        bootbox.dialog({
            message: $scope.Labels.PracticeDeleteMsg,
            title: $scope.Labels.LegalSolutionsSuite,
            buttons: {
                Yes: {
                    label: "Yes",
                    callback: function () {
                        $.ajax({
                            url: deleteFirmPracAreaAPI,
                            cache: false,
                            dataType: "json",
                            async: false,
                            data: {
                                iEnvId: profileData.EnvId,
                                iFirmId: profileData.CompanyId,
                                itypeofLawId: dataItem.TYPE_OF_LAW_ID,
                                dFirmPct: dataItem.FIRM_PCT
                            },
                            success: function (result) {
                                $scope.FirmPracticeAreaGridSource.read();
                            },
                            error: function (result) {
                                alert(result);
                            }
                        });
                    }
                },
                NO: {
                    label: "No"
                }
            }
        });
    }




    $scope.sourceCountry = new kendo.data.DataSource({
        type: "json",
        data: localStorageService.get("commondata").Country
    });



    $scope.TimeKeepersGridOptions = ofcGridOptions('TimeKeepersGrid');
    $scope.TimeKeepersGridOptions.dataBinding = function () { record = 0; }
    $scope.TimeKeepersGridOptions.columns = [
                { field: "TimeKeeperCatCD", title: $scope.Labels.Categories, template: '#:TimeKeeperCatCD#' },
                { field: "AvgHourlyRate", title: $scope.Labels.AvgHourlyRate, attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" }, template: "#= kendo.toString(AvgHourlyRate, 'n2') #" }, ];


    $scope.PageContentLoaded = function () {
        $scope.officeCtrl = $("#LFOfficeComboBox").data("kendoComboBox");
        var officeVal = $scope.LawFirmOffice.OfficeId;
        $scope.officeCtrl.value(officeVal);
        $scope.officeCtrl.unbind('change');
        $scope.officeCtrl.bind('change', $scope.OfficeComboBoxOnChange);
        $scope.countryCtrl = $("#country").data("kendoComboBox");
        var countryVal = $scope.LawFirmOffice.CountryCd;
        $scope.countryCtrl.value(countryVal);
        $scope.countryCtrl.unbind('change');
        $scope.countryCtrl.bind('change', $scope.CountryComboBoxOnChange);
        $scope.stateCtrl = $("#state").data("kendoComboBox");
        var dataSource = new kendo.data.DataSource({
            type: "json",
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getStateDataAPI,
                        data: {
                            iEnvID: localStorageService.get("userProfileData").EnvId,
                            sCountryCode: $scope.countryCtrl.value()
                        },
                        dataType: "json",
                        success: function (result) {
                            options.success(result);
                            $scope.statesinge = $filter('filter')(result, { 'StateCd': $scope.LawFirmOffice.StateCd });
                            var stateVal = $scope.statesinge[0].StateId;
                            $scope.stateCtrl.value(stateVal);
                        },
                        error: function (result) {
                            options.error(result);
                        }
                    });
                }


            }
        });

        $scope.stateCtrl.setDataSource(dataSource);
        $scope.primaryContactsCtrl = $("#PrimaryContacts").data("kendoComboBox");
        $scope.primaryContactsCtrl.setDataSource($scope.PrimaryContactsSource);

        TimeKeeperData(officeVal);
        $scope.LawFirmTimeKeeperSource = new kendo.data.DataSource({
            type: "json",
            transport: {
                read: function (options) {
                    options.success(tkcRes);
                    var avg = 0;

                    for (var key in tkcRes) {
                        avg = avg + tkcRes[key].AvgHourlyRate;
                    }
                    $scope.LawFirmOffice.CurrentRate = (avg / tkcRes.length);
                    $("#CurrentRate").val($scope.LawFirmOffice.CurrentRate);


                }
            }
        })

        $scope.timeKeepersGrid = $("#TimeKeepersGrid").data("kendoGrid");
        $scope.timeKeepersGrid.setDataSource($scope.LawFirmTimeKeeperSource);
        $scope.timeKeepersGrid.dataSource.pageSize($scope.TimeKeepersGridOptions.pageable.pageSize);
        $scope.OfficeInfoValidator = $("#LawFirmOffice").kendoValidator({
            rules: {
                OfficeNameRule: function (input) {
                    var isValid = true;
                    var officeNameVal = $("#OfficeName").val();
                    if (input.is("[name=OfficeName]")) {
                        if (typeof officeNameVal == null || officeNameVal == "")
                            isValid = false;
                    }
                    return isValid;
                },
                OfficeAddr1Rule: function (input) {
                    var isValid = true;
                    var officeAddr1Val = $("#officeAddr1").val();
                    if (input.is("[name=officeAddr1]")) {
                        if (typeof officeAddr1Val == null || officeAddr1Val == "")
                            isValid = false;
                    }
                    return isValid;
                },
                OfficeCityRule: function (input) {
                    var isValid = true;
                    var officeCityVal = $("#officeCity").val();
                    if (input.is("[name=officeCity]")) {
                        if (typeof officeCityVal == null || officeCityVal == "")
                            isValid = false;
                    }
                    return isValid;
                },
                stateRule: function (input) {
                    var isValid = true;
                    var stateVal = $('#state').data("kendoComboBox").value();
                    if (input.is("[name=state]")) {
                        if (typeof stateVal == null || stateVal == "0" || stateVal == "")
                            isValid = false;
                    }
                    return isValid;
                },
                PostalCodeRule: function (input) {
                    var isValid = true;
                    var officePostalCodeVal = $("#officePostalCode").val();
                    if (input.is("[name=officePostalCode]")) {
                        if (typeof officePostalCodeVal == null || officePostalCodeVal == "")
                            isValid = false;
                    }
                    return isValid;
                }
            },
            messages: {
                OfficeNameRule: $scope.Labels.reqOfficeName,
                OfficeAddr1Rule: $scope.Labels.reqAdd1,
                OfficeCityRule: $scope.Labels.reqCity,
                stateRule: $scope.Labels.reqState,
                PostalCodeRule: $scope.Labels.reqPostalCode
            }
        }).data("kendoValidator");
    }

    function TimeKeeperData(pOfficeId) {
        tkcRes = [];
        for (var i = 0; i < $scope.LawFirmTimeKeeperDS.length; i++) {
            if ($scope.LawFirmTimeKeeperDS[i].OfficeId == pOfficeId) {
                tkcRes.push($scope.LawFirmTimeKeeperDS[i]);
            }
        }
    }


    $scope.OfficeComboBoxOnChange = function (e) {
        $scope.LawFirmOffice = $scope.LawFirmOfficeDS[e.sender.selectedIndex];
        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
        $scope.countryCtrl = $("#country").data("kendoComboBox");
        var countryVal = $scope.LawFirmOffice.CountryCd;
        $scope.countryCtrl.value(countryVal);
        $scope.countryCtrl.unbind('change');
        $scope.countryCtrl.bind('change', $scope.CountryComboBoxOnChange);
        $scope.stateCtrl = $("#state").data("kendoComboBox");
        var stateVal = $scope.LawFirmOffice.State;
        $scope.stateCtrl.value(stateVal);
        TimeKeeperData($scope.LawFirmOffice.OfficeId);
        $scope.LawFirmTimeKeeperSource = new kendo.data.DataSource({
            type: "json",
            transport: {
                read: function (options) {
                    options.success(tkcRes);
                }
            }
        })

        $scope.timeKeepersGrid = $("#TimeKeepersGrid").data("kendoGrid");
        $scope.timeKeepersGrid.setDataSource($scope.LawFirmTimeKeeperSource);
    }


    $scope.CountryComboBoxOnChange = function (e) {
        if (typeof $scope.countryCtrl.selectedIndex === 'undefined' || $scope.countryCtrl.selectedIndex === -1 || $scope.countryCtrl.value() === "") {
            $scope.countryCtrl.selectedIndex = -1;
            $scope.countryCtrl.value("");
        }
        else {
            var dataSource = new kendo.data.DataSource({
                type: "json",
                transport: {
                    read: {
                        url: getStateDataAPI,
                        data: {
                            iEnvID: localStorageService.get("userProfileData").EnvId,
                            sCountryCode: $scope.countryCtrl.value()
                        }
                    }
                }
            });
            $scope.stateCtrl.setDataSource(dataSource);
        }
    }

    $scope.LawFirmPracticeSource = new kendo.data.DataSource({
        type: "json",
        transport: {
            read: function (options) {
                $.ajax({
                    url: getLawFrmProfileInfoAPI,
                    data: inputData,
                    dataType: "json",
                    success: function (result) {
                        options.success(result.LawFirmInfoVM);
                    },
                    error: function (result) {
                        options.error(result);
                    }
                });
            }
        }
    });

    $scope.lawFirmClientRefGridSource = new kendo.data.DataSource({
        type: "json",
        transport: {
            read: function (options) {
                $.ajax({
                    url: getLawFrmProfileInfoAPI,
                    data: inputData,
                    dataType: "json",
                    success: function (result) {
                        options.success(result.LawFirmClientReferenceVM);
                    },
                    error: function (result) {
                        options.error(result);
                    }
                });
            },
            create: function (options) {
                var WorksDec;
                $.each($scope.WorkDS, function (index, item) {
                    if (item.Id == options.data.Works)
                        WorksDec = item.Description
                });
                if (WorksDec == null) {
                    showLssMessage($scope.Labels.LegalSolutionsSuite, $scope.Labels.reqWorks);
                    return false;
                }
                if (options.data.Contact == "") {
                    showLssMessage($scope.Labels.LegalSolutionsSuite, $scope.Labels.reqContacts);
                    return false;
                }


                $.ajax({
                    url: AddClientRefrenceContactAPI,
                    data: {
                        iEnvId: profileData.EnvId,
                        iFirmId: profileData.CompanyId,
                        strTypeOfWork: WorksDec,
                        Companyname: options.data.Company,
                        ipContactId: options.data.Contact,
                        iLastUpdateBy: profileData.EmployeeId
                    },
                    dataType: "json",
                    async: false,
                    success: function (result) {
                        showLssMessage($scope.Labels.LegalSolutionsSuite, $scope.Labels.SaveMessage)
                        $scope.lawFirmClientRefGridSource.read();
                        localStorageService.add("cDirty", 'false');
                    },
                    error: function (result) {

                    }
                });

            }

        },
        pageSize: $scope.lawFirmClientRefGridOptions.pageable.pageSize,
        schema: {
            model: {
                id: "FormId",
                fields: {
                    FormId: {
                        editable: false, nullable: true
                    },
                    Company: {
                        nullable: true, validation: { required: { message: $scope.Labels.reqClientMsg } }
                    },
                    Works: {
                        type: "string"
                    },
                    Contact: {
                        type: "string"
                    }
                }
            }
        }
    });
    SetFocus('LFOfficeComboBox', 1000, 2);
    $scope.LawPracticeTypeDataSource = {
        type: "json",
        transport: {
            read: function (options) {
                $.ajax({
                    url: getLkUpPracticeAreasAPI,
                    data: {
                        iEnvId: localStorageService.get("userProfileData").EnvId
                    },
                    dataType: "json",
                    success: function (result) {
                        $scope.WorkDS = result;
                        options.success(result);
                    },
                    error: function (result) {
                        options.error(result);
                    }
                });
            }
        }
    };

    $scope.ClientContactsSource = new kendo.data.DataSource({
        type: "json",
        transport: {
            read: function (options) {
                lssAPIFactory.lssAPIConnect('GET', getPrimaryContactsAPI,
            {
                iEnvId: profileData.EnvId,
                iFirmId: profileData.CompanyId
            })
            .success(function (result) {
                options.success(result);
            })
            .error(function (result) {
                options.error(result);
            });
            }
        }
    });

    $scope.lawFirmClientRefGridOptions.autoBind = true;

    $scope.lawFirmClientRefGridOptions.editable = {
        mode: "inline",
        confirmation: false
    };

    $scope.lawFirmClientRefGridOptions.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];

    $scope.lawFirmClientRefGridOptions.edit = function (e) {

        $(".k-grid-cancel").unbind('click');
        $(".k-grid-cancel").bind('click', function (event) {
            localStorageService.add("cDirty", 'false');
            if (localStorageService.get("cDirty") == 'true') {
                event.preventDefault();
                event.stopPropagation();
                bootbox.dialog({
                    message: "Are you sure you want to leave?",
                    title: "Legal Solutions Suite",
                    buttons: {
                        Yes: {
                            label: CommonLabels.Yes,
                            callback: function () {
                                localStorageService.add("cDirty", 'false');
                                $(".k-grid-cancel").click();
                            }
                        },
                        No: {
                            label: CommonLabels.No,
                            callback: function () {
                                localStorageService.add("cDirty", 'true');
                            }
                        }
                    }
                });
            }

        });
    };

    $scope.lawFirmClientRefGridOptions.dataBound = function (e) {
        var grid = $("#lawFirmClientRefGrid").data("kendoGrid");
        var gridData = grid.dataSource.view();
        for (var g = 0; g < gridData.length; g++) {
            var currentRow = grid.table.find("tr[data-uid='" + e.sender._data[g].uid + "']");
            $(currentRow).find(".k-grid-edit").hide();
        }
        commonLssService.CheckGrid('LSS Assigned LawFirm Client Reference Grid Export', 'lawFirmClientRefGrid');
    }

    $scope.lawFirmClientRefGridOptions.columns = [{
        field: "Company", title: $scope.Labels.Client
    }, {
        field: "Works", title: $scope.Labels.TypeOfWork, editor: ClientRefDropDownEditor
    }, {
        field: "Contact", title: $scope.Labels.Contact, editor: ClientRefContactDDEditor
    }, {
        command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }, {
            name: "destroy", text: " ", imageClass: "k-icon k-delete"
        }], title: "", width: "100px"
    }]

    function ClientRefDropDownEditor(container, options) {
        $('<input name="Works" id="Works" data-text-field="Description" data-value-field="Id" data-bind="value:' + options.field + '"/>')
            .appendTo(container)
            .kendoComboBox({
                autoBind: true,
                dataTextField: "Description",
                dataValueField: "Id",
                dataSource: $scope.LawPracticeTypeDataSource,
                placeholder: "Select an item..."
            });
    }


    function ClientRefContactDDEditor(container, options) {
        $('<input name="Contact" id="Contact" data-text-field="EmployeeName" data-value-field="EmployeeId" data-bind="value:' + options.field + '"/>')
            .appendTo(container)
            .kendoComboBox({
                autoBind: true,
                dataTextField: "EmployeeName",
                dataValueField: "EmployeeId",
                dataSource: $scope.ClientContactsSource,
                placeholder: "Select an item..."
            });
    }

    $scope.lawFirmClientRefGridOptions.remove = function (e) {
        if (e !== undefined)
            e.preventDefault();
        var Companyname = e.model.Company;
        bootbox.dialog({
            message: $scope.Labels.DeleteMsg,
            title: $scope.Labels.LegalSolutionsSuite,
            buttons: {
                Yes: {
                    label: "Yes",
                    callback: function () {
                        $.ajax({
                            url: DeleteClientRefrenceContactAPI,
                            cache: false,
                            dataType: "json",
                            async: false,
                            data: {
                                iEnvId: profileData.EnvId,
                                iFirmId: profileData.CompanyId,
                                Companyname: Companyname
                            },
                            success: function (result) {
                                $scope.lawFirmClientRefGridSource.read();
                            },
                            error: function (result) {
                                alert(result);
                            }
                        });
                    }
                },
                NO: {
                    label: "No",
                    callback: function () {
                        $scope.lawFirmClientRefGridSource.read();
                    }
                }
            }
        });
        $scope.lawFirmClientRefGridSource.read();
    }


    $scope.btnPASave_Click = function () {
        var valPartners = $("#Partners_NBR").val();
        var valCounsel = $("#Counsel_NBR").val();
        var valAssociates = $("#Associates_NBR").val();
        var valParaLegals = $("#ParaLegals_NBR").val();
        $.ajax({
            url: UpdateFirmProfCatsAPI,
            cache: false,
            dataType: "json",
            async: false,
            data: {
                iEnvId: profileData.EnvId,
                iFirmId: profileData.CompanyId,
                iNumPartners: valPartners,
                iNumOfCounsel: valCounsel,
                iNumAssociates: valAssociates,
                iNumParalegals: valParaLegals
            },
            success: function (result) {
                //showLssMessage($scope.Labels.LegalSolutionsSuite, $scope.Labels.SaveMessage)
                showLssNotification('', $scope.Labels.SaveMessage, 'success');
                $scope.FirmProfCategoriesSource.read();
                localStorageService.add("cDirty", 'false');
            },
            error: function (result) {
                alert(result);
            }
        });
    }

    function UpdateOfficeData(pSaveType) {
        if ($scope.OfficeInfoValidator.validate()) {
            var valofficeAddr1 = $("#officeAddr1").val();
            var valofficeAddr2 = $("#officeAddr2").val();
            var valofficeAddr3 = $("#officeAddr3").val();
            var valofficeCity = $("#officeCity").val();
            var valofficePostalCode = $("#officePostalCode").val();
            var valOfficePhone = $("#OfficePhone").val();
            var valOfficeFax = $("#OfficeFax").val();
            var valFirmtaxId = $("#FirmtaxId").val();
            var valemail = $("#OfficeEmail").val();
            var valCountryId = $('#country').data("kendoComboBox").value();
            var valStateId = $('#state').data("kendoComboBox").value();
            var valPrimaryContactsId = $('#PrimaryContacts').data("kendoComboBox").value();
            if (valPrimaryContactsId == "") valPrimaryContactsId = 0;
            var valOfficeId = $('#LFOfficeComboBox').data("kendoComboBox").value();
            if (valOfficeId == "") valOfficeId = 0;
            var valOfficeName = $("#OfficeName").val();
            $.ajax({
                url: updateFirmOfficeAPI,
                cache: false,
                dataType: "json",
                async: false,
                data: {
                    iEnvId: profileData.EnvId,
                    iFirmId: profileData.CompanyId,
                    iFirmOffId: valOfficeId,
                    sOfficeName: valOfficeName,
                    sAddress1: valofficeAddr1,
                    sAddress2: valofficeAddr2,
                    sAddress3: valofficeAddr3,
                    sCity: valofficeCity,
                    iStateId: valStateId,
                    sZip: valofficePostalCode,
                    sCountryCd: valCountryId,
                    sPhoneNo: valOfficePhone,
                    sFaxNo: valOfficeFax,
                    sTaxId: valFirmtaxId,
                    sEmailAddr: valemail,
                    iPrimaryContactId: valPrimaryContactsId,
                    iEmpId: profileData.EmployeeId
                },
                success: function (result) {
                    showLssMessage($scope.Labels.LegalSolutionsSuite, $scope.Labels.SaveMessage)
                    localStorageService.add("cDirty", 'false');
                    $scope.FirmPracticeAreaGridSource.read();
                    if (pSaveType == 'Add') {
                        $scope.btnSDisable = false;
                        $scope.btnADisable = true;
                    }
                },
                error: function (result) {
                }
            });

        }
    }


    $scope.btnSave_Click = function ($event) {
        if ($event == undefined)
            $event.preventDefault();

        var SaveType = 'Update';
        UpdateOfficeData(SaveType);
    }

    $scope.btnAdd_Click = function ($event) {
        if ($event == undefined)
            $event.preventDefault();
        var SaveType = 'Add';
        UpdateOfficeData(SaveType);
    }

    $scope.btnClear_Click = function () {
        $scope.btnSDisable = true;
        if ($scope.isLawFirm) {
            $scope.btnADisable = false;
        }
        $scope.officeCtrl = $("#LFOfficeComboBox").data("kendoComboBox");
        $scope.officeCtrl.value(null);
        $scope.countryCtrl = $("#country").data("kendoComboBox");
        $scope.countryCtrl.value(null);
        $scope.stateCtrl = $("#state").data("kendoComboBox");
        $scope.stateCtrl.value(null);
        $scope.primaryConCtrl = $("#PrimaryContacts").data("kendoComboBox");
        $scope.primaryConCtrl.value(null);

        if (typeof $scope.LawFirmOffice != 'undefined')
            $scope.LawFirmOffice = $scope.LawFirmOffice[-1];
        else if (!$scope.isLawFirm) {
            InitializeNotLoaded();
        }

        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
    }

    function InitializeNotLoaded() {
        $('#OfficeName').val('');
        $('#officeAddr1').val('');
        $('#officeAddr2').val('');
        $('#officeAddr3').val('');
        $('#officeCity').val('');
        $('#officePostalCode').val('');
        $('#OfficeEmail').val('');
        $('#OfficePhone').val('');
        $('#OfficeFax').val('');
        $('#FirmtaxId').val('');
        $('#CurrentRate').val('');
        //$scope.LawFirmOffice = { OfficeName: "", ADDRESS1: "", ADDRESS2: "", ADDRESS3: "", City: "", PostalCd: "", EmailAddress: "", PhoneNO: "", FaxNo: "", TaxIDField: "", CurrentRate :0};
    }

    //Changes for One Beacon
    var preventActionLicensing = false;
    var preventActionPrac = false;
    $scope.lawyerLicensingGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Lawyer Licensing Grid Export', 'lawyerLicensingGrid'));
    $scope.lawyerPracticeGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Lawyer Practice Grid Export', 'lawyerPracticeGrid'));
    $scope.listViewTemplateEducation = $("#templateEducationInfo").html();
    $scope.listViewTemplateOther = $("#templaterOtherInfo").html();
    $scope.LawLkupGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Law Lookup Grid Export', 'theLawGrid'));
    $scope.takeGridData = function () {
        return {
            iEnvId: localStorageService.get("userProfileData").EnvId,
            intCompanyId: -1,
            strFirmName: localStorageService.get("userProfileData").CompanyName,
            strLawyerName: '',
            intCaseTypeId: -1,
            intCaseRat: -1,
            intPractAreaId: -1,
            strCountryCd: '',
            strJurisCd: '',
            intFedDistId: -1,
            intStateId: -1,
            strCityName: '',
            intTypeOfLaw: -1,
            intDivId: -1,
            strLOBCd: '',
            strNationalCounselInd: '',
            strRegionalCounselInd: '',
            numOfParams: 18,
            empPractAreaId: -1,
            matterDivID: 0
        };
    }
    $scope.LawLkupGridOptions.dataSource = {
        
        transport: {
            read: {
                url: getLkUpSearchResultsForLawyerAPI,
                type: "json",
                type: 'POST',
                contentType: 'application/json; charset=utf-8'
            },
            parameterMap: function (data, type) {
                $scope.gridData = $scope.takeGridData();
                return JSON.stringify($scope.gridData);
            }
        },
        pageSize: $scope.LawLkupGridOptions.pageable.pageSize,
        schema: {
            model: {
                fields: {
                    LawyerName: { type: "string" },
                    CompanyName: { type: "string" },
                    Rating: { type: "number" },
                    OfficeName: { type: "string" }
                }
            }
        }
    };
    $scope.LawLkupGridOptions.autoBind = false;
    $scope.onTabSelectLawyer = function (e) {
        $scope.listViewLayerEducInfo.cancel();
    };

    $scope.LawLkupGridOptions.detailCollapse = function (e) {
        if ($scope.collapsedEduView) {
            $scope.collapsedEduView.cancel();
        }
        $scope.listViewLayerEducInfo.cancel();

        if ($scope.collapsedOtherView) {
            $scope.collapsedOtherView.cancel();
        }
        $scope.listViewLayerOtherInfo.cancel();
    };
    $scope.LawLkupGridOptions.detailExpand = function (e) {
        if ($scope.expandedLawyerRow != null && $scope.expandedLawyerRow[0] != e.masterRow[0]) {
            $scope.theLawGrid.collapseRow($scope.expandedLawyerRow);
        }
        $scope.expandedLawyerRow = e.masterRow;
        $scope.expandedEmployeeID = $("#theLawGrid").data("kendoGrid").dataItem($scope.expandedLawyerRow).EmployeeId;
    };
    $scope.LawLkupGridOptions.detailInit = function (e) {
        $scope.options = {
            format: "#"
        }
        glblEmpId = e.data.EmployeeId;
        $scope.tabStripLawyer = e.detailRow.find(".credentialstab-details").data("kendoTabStrip");
        $scope.tabStripLawyer.bind("select", $scope.onTabSelectLawyer);

        $scope.onSelectEducation = function (e) {
            localStorageService.add("cDirty", 'false');
            if (localStorageService.get("cDirty") == 'true') {
                e.preventDefault();
                e.stopPropagation();
                bootbox.dialog({
                    message: "Are you sure you want to leave?",
                    title: "Legal Solutions Suite",
                    buttons: {
                        Yes: {
                            label: CommonLabels.Yes,
                            callback: function () {
                                localStorageService.add("cDirty", 'false');
                                $("#tEducation").click();
                            }
                        },
                        No: {
                            label: CommonLabels.No,
                            callback: function () {
                                localStorageService.add("cDirty", 'true');
                            }
                        }
                    }
                });
            }
        }

        $scope.onSelectLicensing = function (e) {
            localStorageService.add("cDirty", 'false');
            if (localStorageService.get("cDirty") == 'true') {
                e.preventDefault();
                e.stopPropagation();
                bootbox.dialog({
                    message: "Are you sure you want to leave?",
                    title: "Legal Solutions Suite",
                    buttons: {
                        Yes: {
                            label: CommonLabels.Yes,
                            callback: function () {
                                localStorageService.add("cDirty", 'false');
                                $("#tLicensing").click();
                            }
                        },
                        No: {
                            label: CommonLabels.No,
                            callback: function () {
                                localStorageService.add("cDirty", 'true');
                            }
                        }
                    }
                });
            }
        }

        $scope.onSelectPracticeArea = function (e) {
            localStorageService.add("cDirty", 'false');
            if (localStorageService.get("cDirty") == 'true') {
                e.preventDefault();
                e.stopPropagation();
                bootbox.dialog({
                    message: "Are you sure you want to leave?",
                    title: "Legal Solutions Suite",
                    buttons: {
                        Yes: {
                            label: CommonLabels.Yes,
                            callback: function () {
                                localStorageService.add("cDirty", 'false');
                                $("#tPracticeArea").click();
                            }
                        },
                        No: {
                            label: CommonLabels.No,
                            callback: function () {
                                localStorageService.add("cDirty", 'true');
                            }
                        }
                    }
                });
            }
        }

        $scope.onSelectOther = function (e) {
            localStorageService.add("cDirty", 'false');
            if (localStorageService.get("cDirty") == 'true') {
                e.preventDefault();
                e.stopPropagation();
                bootbox.dialog({
                    message: "Are you sure you want to leave?",
                    title: "Legal Solutions Suite",
                    buttons: {
                        Yes: {
                            label: CommonLabels.Yes,
                            callback: function () {
                                localStorageService.add("cDirty", 'false');
                                $("#tOther").click();
                            }
                        },
                        No: {
                            label: CommonLabels.No,
                            callback: function () {
                                localStorageService.add("cDirty", 'true');
                            }
                        }
                    }
                });
            }
        }

        var inputData = {
            iEnvId: localStorageService.get("userProfileData").EnvId,
            iEmpId: e.data.EmployeeId
        };

        $scope.LawyerEducSource = new kendo.data.DataSource({
            type: "json",
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getLawyerEducationInfoAPI,
                        cache: false,
                        async: false,
                        data: inputData,
                        dataType: "json",
                        success: function (result) {
                            if (result.length > 0) {
                                result[0].GRADUATE2_YEAR = result[0].GRADUATE2_YEAR == "" ? 0 : result[0].GRADUATE2_YEAR;
                                result[0].LAW_YEAR = result[0].LAW_YEAR == "" ? 0 : result[0].LAW_YEAR;
                                result[0].GRADUATE1_YEAR = result[0].GRADUATE1_YEAR == "" ? 0 : result[0].GRADUATE1_YEAR;
                                result[0].UNDERGRADUATE_YEAR = result[0].UNDERGRADUATE_YEAR == "" ? 0 : result[0].UNDERGRADUATE_YEAR;
                                result[0].EmployeeId = e.data.EmployeeId;
                                options.success(result);
                            }
                            else {
                                options.success([{
                                    UNDERGRADUATE_SCHOOL_ID: '', UNDERGRADUATE_SCHOOL: '', UNDERGRADUATE_DEGREE: '',
                                    UNDERGRADUATE_YEAR: 0, UNDERGRADUATE_ADDITIONAL_DESC: '', GRADUATE1_SCHOOL_ID: '',
                                    GRADUATE1_SCHOOL: '', GRADUATE1_DEGREE: '', GRADUATE1_YEAR: 0, GRADUATE1_ADDITIONAL_DESC: '',
                                    GRADUATE2_SCHOOL_ID: '', GRADUATE2_SCHOOL: '', GRADUATE2_DEGREE: '', GRADUATE2_YEAR: 0,
                                    GRADUATE2_ADDITIONAL_DESC: '', LAW_SCHOOL_ID: '', LAW_SCHOOL: '', LAW_DEGREE: '',
                                    LAW_YEAR: 0, LAW_ADDITIONAL_DESC: '', OTHER_ADDITIONAL_DESC: '', EmployeeId: e.data.EmployeeId
                                }]);
                            }
                            $scope.LawyerEduInfo = $scope.LawyerEducSource._data[0];
                        },
                        error: function (result) {
                            options.error(result);
                        }
                    });
                }
            },
            schema: {
                model: {
                    UNDERGRADUATE_SCHOOL_ID: "UNDERGRADUATE_SCHOOL_ID",
                    UNDERGRADUATE_SCHOOL: "UNDERGRADUATE_SCHOOL",
                    UNDERGRADUATE_DEGREE: "UNDERGRADUATE_DEGREE",
                    UNDERGRADUATE_YEAR: "UNDERGRADUATE_YEAR",
                    UNDERGRADUATE_ADDITIONAL_DESC: "UNDERGRADUATE_ADDITIONAL_DESC",
                    GRADUATE1_SCHOOL_ID: "GRADUATE1_SCHOOL_ID",
                    GRADUATE1_SCHOOL: "GRADUATE1_SCHOOL",
                    GRADUATE1_DEGREE: "GRADUATE1_DEGREE",
                    GRADUATE1_YEAR: "GRADUATE1_YEAR",
                    GRADUATE1_ADDITIONAL_DESC: "GRADUATE1_ADDITIONAL_DESC",
                    GRADUATE2_SCHOOL_ID: "GRADUATE2_SCHOOL_ID",
                    GRADUATE2_SCHOOL: "GRADUATE2_SCHOOL",
                    GRADUATE2_DEGREE: "GRADUATE2_DEGREE",
                    GRADUATE2_YEAR: "GRADUATE2_YEAR",
                    GRADUATE2_ADDITIONAL_DESC: "GRADUATE2_ADDITIONAL_DESC",
                    LAW_SCHOOL_ID: "LAW_SCHOOL_ID",
                    LAW_SCHOOL: "LAW_SCHOOL",
                    LAW_DEGREE: "LAW_DEGREE",
                    LAW_YEAR: "LAW_YEAR",
                    LAW_ADDITIONAL_DESC: "LAW_ADDITIONAL_DESC",
                    OTHER_ADDITIONAL_DESC: "OTHER_ADDITIONAL_DESC"
                }
            }
        });
        $scope.collapsedEduView = $scope.listViewLayerEducInfo;
        $scope.listViewLayerEducInfo = e.detailRow.find(".education-details").data("kendoListView");

        ////Attach the datasource to the detail Firm Info listview
        $scope.listViewLayerEducInfo.setDataSource($scope.LawyerEducSource);

        $scope.LawyerLicenseSource = new kendo.data.DataSource({
            type: "json",
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getLawyerLicenseInfoAPI,
                        data: inputData,
                        dataType: "json",
                        success: function (result) {
                            options.success(result);
                        },
                        error: function (result) {
                            options.error(result);
                        }
                    });
                },
                create: function (options) {
                    preventActionLicensing = false;
                    if ((options.data.Trial_Ind !== true) && (options.data.APPEALS_IND !== true)) {
                        showLssNotification($scope.Labels.LegalSolutionsSuite, $scope.Labels.LicenseTrialAppealMsgLFP, 'danger');
                        return;
                    }
                    $.ajax({
                        url: InsertLawyerLicenseInfoAPI,
                        cache: false,
                        dataType: "json",
                        async: false,
                        data: {
                            iEnvId: profileData.EnvId,
                            LawyerId: e.data.EmployeeId,
                            StateId: options.data.State_Name,
                            CourtCode: options.data.Jurisdiction_Type_Desc,
                            StateBarNo: "77",
                            Year: options.data.Year_Admitted,
                            TrialInd: options.data.Trial_Ind === true ? "1" : "0",
                            AppealInd: options.data.APPEALS_IND === true ? "1" : "0",
                            AddDesc: options.data.ADDITIONAL_DESC,
                            EmpId: profileData.EmployeeId
                        },
                        success: function (result) {
                            localStorageService.add("cDirty", 'false');
                            if (result == 1) {
                                showLssNotification($scope.Labels.LegalSolutionsSuite, $scope.Labels.LicenseNotSavedMsgLFP, 'danger');
                            }
                            else if (result == 2) {
                                showLssNotification($scope.Labels.LegalSolutionsSuite, $scope.Labels.LicenseRecheckMsgLFP, 'danger');
                                //options.success(result);
                            }
                            else
                                $scope.LawyerLicenseSource.read();
                        },
                        error: function (result) {
                            options.error(result);
                        }
                    });
                },
                update: function (options) {
                    preventActionLicensing = false;
                    if ((options.data.Trial_Ind !== true) && (options.data.APPEALS_IND !== true)) {
                        showLssNotification($scope.Labels.LegalSolutionsSuite, $scope.Labels.LicenseTrialAppealMsgLFP, 'danger');
                        return;
                    }

                    $.ajax({
                        url: UpdateLawyerLicenseInfoAPI,
                        cache: false,
                        dataType: "json",
                        async: false,
                        data: {
                            iEnvId: profileData.EnvId,
                            LicenseId: options.data.LICENSE_ID,
                            StateId: options.data.State_ID,
                            CourtCode: options.data.Court_ID,
                            StateBarNo: "77",
                            Year: options.data.Year_Admitted,
                            TrialInd: options.data.Trial_Ind === true ? "1" : "0",
                            AppealInd: options.data.APPEALS_IND === true ? "1" : "0",
                            AddDesc: options.data.ADDITIONAL_DESC,
                            EmpId: profileData.EmployeeId
                        },
                        success: function (result) {
                            localStorageService.add("cDirty", 'false');
                            if (result == 1) {
                                showLssNotification($scope.Labels.LegalSolutionsSuite, $scope.Labels.LicenseNotSavedMsgLFP, 'danger');
                            }
                            else if (result == 2) {
                                showLssNotification($scope.Labels.LegalSolutionsSuite, $scope.Labels.LicenseRecheckMsgLFP, 'danger');
                                //options.success(result);
                            }
                            else
                                $scope.LawyerLicenseSource.read();
                        },
                        error: function (result) {
                            options.error(result);
                        }
                    });
                }
            },
            pageSize: $scope.lawyerLicensingGridOptions.pageable.pageSize,
            schema: {
                model: {
                    id: "LICENSE_ID",
                    fields: {
                        EMPLOYEE_ID: { editable: true, nullable: true },
                        State_Name: { editable: true, nullable: false },
                        Jurisdiction_Type_Desc: { editable: true, nullable: false },
                        Year_Admitted: {
                            editable: true,
                            nullable: false,
                            type: "number",
                            validation: {
                                min: 1900,
                                max: new Date().getFullYear(),
                                required: { message: $scope.Labels.LicenseAdmittedYearMsgLFP }
                            }
                        },
                        Trial_Ind: { editable: true, nullable: true, type: "boolean" },
                        APPEALS_IND: { editable: true, nullable: true, type: "boolean" },
                        ADDITIONAL_DESC: { editable: true, nullable: true, validation: { required: { message: $scope.Labels.LicenseAddDescMsgLFP } } }
                    }
                }
            },
            requestStart: function (e) { //prevent grid navigation
                if (preventActionLicensing) {
                    e.preventDefault();
                }
            }
        });

        $scope.collapsedLicView = $scope.lawyerLicensingGridView;
        $scope.lawyerLicensingGridView = e.detailRow.find(".lawyerLicensingGrid").data("kendoGrid");
        $scope.lawyerLicensingGridView.setDataSource($scope.LawyerLicenseSource);

        $scope.LawyerPracticeSource = new kendo.data.DataSource({
            type: "json",
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getLawyerPracticeAreaInfoAPI,
                        data: inputData,
                        dataType: "json",
                        success: function (result) {
                            options.success(result);
                        },
                        error: function (result) {
                            options.error(result);
                        }
                    });
                },
                update: function (options) {
                    preventActionPrac = false;
                    var TypeOfLawId;
                    if (parseInt(options.data.TYPE_OF_LAW_DESC) == options.data.TYPE_OF_LAW_DESC)
                        TypeOfLawId = options.data.TYPE_OF_LAW_DESC;
                    else
                        TypeOfLawId = options.data.TYPE_OF_LAW_ID;
                    if (TypeOfLawId == "") {
                        showLssMessage($scope.Labels.LegalSolutionsSuite, $scope.Labels.PracticeAreaMsgLFP);
                        return false;
                    }
                    $.ajax({
                        url: updateLawyerPracAreasAPI,
                        cache: false,
                        dataType: "json",
                        data: {
                            iEnvId: profileData.EnvId,
                            iEmpId: e.data.EmployeeId,
                            iTypeOfLawId: TypeOfLawId,
                            iFirmId: profileData.CompanyId,
                            dFirmPct: options.data.FIRM_PCT,
                            iNoYears: options.data.NO_OF_YEARS,
                            sProfOrgs: options.data.PROFESSIONAL_ORGANIZATIONS_DESC,
                            iLastUpdateBy: profileData.EmployeeId,
                            iPreTypeOfLawId: options.data.TYPE_OF_LAW_ID
                        },
                        success: function (result) {
                            localStorageService.add("cDirty", 'false');
                            if (result == 2) {
                                showLssNotification($scope.Labels.LegalSolutionsSuite, $scope.Labels.PracticeAreaSaveMsgLFP, 'danger');
                            }
                            else if (result == 1) {
                                showLssNotification($scope.Labels.LegalSolutionsSuite, $scope.Labels.PracticeAreaSaveMsgReqLFP, 'danger');
                            }
                            else {
                                $scope.LawyerPracticeSource.read();
                            }
                        },
                        error: function (result) {
                            options.error(result);
                        }
                    });
                },
                create: function (options) {
                    preventActionPrac = false;
                    var TypeOfLawId = options.data.TYPE_OF_LAW_DESC;
                    if (TypeOfLawId == "") {
                        showLssMessage($scope.Labels.LegalSolutionsSuite, $scope.Labels.PracticeAreaMsgLFP);
                        return false;
                    }
                    $.ajax({
                        url: insertLawyerPracAreasAPI,
                        cache: false,
                        dataType: "json",
                        data: {
                            iEnvId: profileData.EnvId,
                            iEmpId: e.data.EmployeeId,
                            iTypeOfLawId: TypeOfLawId,
                            iFirmId: profileData.CompanyId,
                            dFirmPct: options.data.FIRM_PCT,
                            iNoYears: options.data.NO_OF_YEARS,
                            sProfOrgs: options.data.PROFESSIONAL_ORGANIZATIONS_DESC,
                            iLastUpdateBy: profileData.EmployeeId
                        },
                        success: function (result) {
                            localStorageService.add("cDirty", 'false');
                            if (result == 2) {
                                showLssNotification($scope.Labels.LegalSolutionsSuite, $scope.Labels.PracticeAreaSaveMsgLFP, 'danger');
                            }
                            else if (result == 1) {
                                showLssNotification($scope.Labels.LegalSolutionsSuite, $scope.Labels.PracticeAreaSaveMsgReqLFP, 'danger');
                            }
                            else {
                                $scope.LawyerPracticeSource.read();
                            }
                        },
                        error: function (result) {
                            options.error(result);
                        }
                    });
                }
            },
            pageSize: $scope.lawyerPracticeGridOptions.pageable.pageSize,
            schema: {
                model: {
                    id: "TYPE_OF_LAW_ID",
                    fields: {
                        EMPLOYEE_ID: { editable: false, nullable: true },
                        TYPE_OF_LAW_DESC: { type: "string" },
                        NO_OF_YEARS: { type: "number", validation: { required: { message: $scope.Labels.NoOfYearsMsgLFP }, min: 1, max: 9999 } },
                        FIRM_PCT: { type: "number", validation: { required: { message: $scope.Labels.PercentageNumberMsgLFP }, min: 1, max: 9 } },
                        PROFESSIONAL_ORGANIZATIONS_DESC: { type: "string" }
                    }
                }
            },
            requestStart: function (e) { //prevent grid navigation
                if (preventActionPrac) {
                    e.preventDefault();
                }
            }
        });
        $scope.collapsedPracView = $scope.lawyerPracticeGridView;
        $scope.lawyerPracticeGridView = e.detailRow.find(".lawyerPracticeGrid").data("kendoGrid");
        $scope.lawyerPracticeGridView.setDataSource($scope.LawyerPracticeSource);

        $scope.LawyerOtherSource = new kendo.data.DataSource({
            type: "json",
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getLawyerOtherInfoAPI,
                        data: inputData,
                        dataType: "json",
                        async: false,
                        success: function (result) {
                            if (result.length > 0) {
                                result[0].EmployeeId = e.data.EmployeeId;
                                $scope.attorney_additional_data = result[0].attorney_additional_data;
                                $scope.attorney_additional_dataComments = result[0].attorney_additional_dataComments;
                                options.success(result);
                            }
                            else {
                                $scope.attorney_additional_data = "";
                                $scope.attorney_additional_dataComments = "";
                                options.success([{ attorney_additional_data: '', attorney_additional_dataComments: '', EmployeeId: e.data.EmployeeId }]);
                            }
                        },
                        error: function (result) {
                            options.error(result);
                        }
                    });
                }
            }
        });
        $scope.collapsedOtherView = $scope.listViewLayerOtherInfo;
        $scope.listViewLayerOtherInfo = e.detailRow.find(".Other-details").data("kendoListView");
        $scope.listViewLayerOtherInfo.setDataSource($scope.LawyerOtherSource);
    };

    $scope.LawLkupGridOptions.columns = [{
        field: "LawyerName",
        title: $scope.Labels.Name
    }, {
        field: "CompanyName",
        title: $scope.Labels.FirmName01
    }, {
        field: "Rating",
        title: $scope.Labels.Rating
    }, {
        field: "OfficeName",
        title: $scope.Labels.Office
    }
    ];

    $scope.LawLkupGridOptions.dataBound = function (e) {
        commonLssService.CheckGrid('LSS Law Lookup Grid Export', 'theLawGrid');
    }

    //licensing grid
    var LoadLawyerLicensedata;
    LoadLawyerLicenseDropdownDetails();

    function LoadLawyerLicenseDropdownDetails() {
        $.ajax({
            url: LoadLawyerLicenseDropDownAPI,
            data: {
                iEnvID: localStorageService.get("userProfileData").EnvId
            },
            dataType: "json",
            async: false,
            success: function (result) {
                LoadLawyerLicensedata = result;
            },
            error: function (result) {
                alert(result);
            }
        });
    }
    $scope.lawyerLicensingGridOptions.autoBind = true;
    $scope.lawyerLicensingGridOptions.columns = [
        { field: "State_Name", title: $scope.Labels.StateProvinceLFP, editor: LicenseStateComboEditor },
        { field: "Jurisdiction_Type_Desc", title: $scope.Labels.Court01LFP, editor: LicenseCourtComboEditor },
        { field: "Year_Admitted", title: $scope.Labels.YearAdmittedLFP, format: "{0:0}" },
        { field: "Trial_Ind", title: $scope.Labels.TrialLFP, template: "#= (Trial_Ind === true ? 'Yes': 'No')#" },
        { field: "APPEALS_IND", title: $scope.Labels.AppealsLFP, template: "#= (APPEALS_IND === true ? 'Yes': 'No')#" },
        { field: "ADDITIONAL_DESC", title: $scope.Labels.CourtyDistrictAppealsCourtLFP },
        { command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }, { text: " ", imageClass: "k-icon k-delete", click: lawyerLicensingGridOptionsremove }], title: "", width: "100px" }
    ];
    $scope.lawyerLicensingGridOptions.datasource = $scope.LawyerLicenseSource;

    $scope.lawyerLicensingGridOptions.editable = {
        mode: "inline",
        confirmation: false
    };

    $scope.lawyerLicensingGridOptions.excelExport = function (e) {
        var sheet = e.workbook.sheets[0];

        for (var rowIndex = 1; rowIndex < sheet.rows.length; rowIndex++) {
            var row = sheet.rows[rowIndex];
            row.cells[4].value = row.cells[4].value == true ? 'Yes' : 'No';
            row.cells[3].value = row.cells[3].value == true ? 'Yes' : 'No';
        }
    }

    $scope.lawyerLicensingGridOptions.saveChanges = function () {
        preventActionLicensing = false;
    };

    $scope.lawyerLicensingGridOptions.cancel = function () {
        preventActionLicensing = false;
    };

    $scope.lawyerLicensingGridOptions.dataBound = function (e) {
        preventActionLicensing = false;
        commonLssService.CheckGrid('LSS Lawyer License Grid Export', 'lawyerLicensingGrid');
    };

    $scope.lawyerLicensingGridOptions.toolbar = [{ name: "create", text: " " }];

    $scope.lawyerLicensingGridOptions.edit = function (e) {
        preventActionLicensing = true;
        $(".k-grid-cancel").unbind('click');
        $(".k-grid-cancel").bind('click', function (event) {
            localStorageService.add("cDirty", 'false');
            if (localStorageService.get("cDirty") == 'true') {
                event.preventDefault();
                event.stopPropagation();
                bootbox.dialog({
                    message: "Are you sure you want to leave?",
                    title: "Legal Solutions Suite",
                    buttons: {
                        Yes: {
                            label: CommonLabels.Yes,
                            callback: function () {
                                localStorageService.add("cDirty", 'false');
                                $(".k-grid-cancel").click();
                            }
                        },
                        No: {
                            label: CommonLabels.No,
                            callback: function () {
                                localStorageService.add("cDirty", 'true');
                            }
                        }
                    }
                });
            }
        });
    }

    function lawyerLicensingGridOptionsremove(e) {
        if (e !== undefined)
            e.preventDefault();
        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        bootbox.dialog({
            message: $scope.Labels.LicenseRemoveMsgLFP,
            title: $scope.Labels.LegalSolutionsSuite,
            buttons: {
                Yes: {
                    label: "Yes",
                    callback: function () {
                        $.ajax({
                            url: DeleteLawyerLicenseInfoAPI,
                            cache: false,
                            dataType: "json",
                            async: false,
                            data: {
                                iEnvId: profileData.EnvId,
                                LicenseId: dataItem.LICENSE_ID,
                            },
                            success: function (result) {
                                $scope.LawyerLicenseSource.read();
                            },
                            error: function (result) {
                                alert(result);
                            }
                        });
                    }
                },
                NO: {
                    label: "No",
                    callback: function () {
                        //$scope.LawyerLicenseSource.read();
                    }
                }
            }
        });
        //$scope.LawyerLicenseSource.read();
    }

    function LicenseStateComboEditor(container, options) {
        if (options.model.LICENSE_ID !== "") {
            $('<input name="State_Name" id="State_Name" required data-required-msg="' + $scope.Labels.StateProvReqMsgLFP + '" disabled data-text-field="State" data-value-field="StateId" data-bind="value:' + options.field + '"/>')
            .appendTo(container)
            .kendoComboBox({
                autoBind: true,
                dataTextField: "State",
                dataValueField: "StateId",
                dataSource: LoadLawyerLicensedata.StateList.lstStates,
                placeholder: "Select an item..."
            });
        }
        else {
            $('<input name="State_Name" id="State_Name"  required data-required-msg="' + $scope.Labels.StateProvReqMsgLFP + '" data-text-field="State" data-value-field="StateId" data-bind="value:' + options.field + '"/>')
            .appendTo(container)
            .kendoComboBox({
                autoBind: true,
                dataTextField: "State",
                dataValueField: "StateId",
                dataSource: LoadLawyerLicensedata.StateList.lstStates,
                placeholder: "Select an item..."
            });

            var tooltipElement = $('<span class="k-invalid-msg" data-for="' + options.field + '"></span>');
            tooltipElement.appendTo(container);
        }
    }

    function LicenseCourtComboEditor(container, options) {
        if (options.model.LICENSE_ID !== "") {
            $('<input name="Jurisdiction_Type_Desc" id="Jurisdiction_Type_Desc" required data-required-msg="' + $scope.Labels.CourtReqMsgLFP + '" disabled data-text-field="Name" data-value-field="Code" data-bind="value:' + options.field + '"/>')                
            .appendTo(container)
            .kendoComboBox({
                autoBind: true,
                dataTextField: "Name",
                dataValueField: "Code",
                dataSource: LoadLawyerLicensedata.CourtList.lstCourts,
                placeholder: "Select an item..."
            });
        }
        else {
            $('<input name="Jurisdiction_Type_Desc" id="Jurisdiction_Type_Desc" required data-required-msg="' + $scope.Labels.CourtReqMsgLFP + '" data-text-field="Name" data-value-field="Code" data-bind="value:' + options.field + '"/>')
            .appendTo(container)
            .kendoComboBox({
                autoBind: true,
                dataTextField: "Name",
                dataValueField: "Code",
                dataSource: LoadLawyerLicensedata.CourtList.lstCourts,
                placeholder: "Select an item..."
            });

            var tooltipElement = $('<span class="k-invalid-msg" data-for="' + options.field + '"></span>');
            tooltipElement.appendTo(container);
        }
    }

    //end licensing grid

    //practice area grid

    //LawFirmType Datasources used for comboBoxes in the Filter div
    $scope.SearchLawPracticeTypeDataSource = {
        type: "json",
        transport: {
            read: function (options) {
                $.ajax({
                    url: getLkUpPracticeAreasAPI,
                    data: {
                        iEnvId: localStorageService.get("userProfileData").EnvId
                    },
                    dataType: "json",
                    success: function (result) {
                        options.success(result);
                    },
                    error: function (result) {
                        options.error(result);
                    }
                });
            }
        }
    };

    $scope.lawyerPracticeGridOptions.autoBind = true;
    $scope.lawyerPracticeGridOptions.columns = [
        { field: "TYPE_OF_LAW_ID", title: "TYPE_OF_LAW_ID", hidden: true, menu: false },
        { field: "TYPE_OF_LAW_DESC", title: $scope.Labels.PracticeAreaLFP, editor: PracticeDropDownEditor },
        { field: "NO_OF_YEARS", title: $scope.Labels.NoofYearsLFP, format: "{0:n0}" },
        {
            field: "FIRM_PCT", title: $scope.Labels.PercentofpracticeLFP, format: "{0:n0}"
        },
        { field: "PROFESSIONAL_ORGANIZATIONS_DESC", title: $scope.Labels.ProfessionalOrgsLFP },
        { command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }, { imageClass: "k-icon k-delete", click: lawyerPracticeGridOptionsremove, text: " " }], title: "", width: "100px" }
    ];

    $scope.lawyerPracticeGridOptions.datasource = $scope.LawyerPracticeSource;

    $scope.lawyerPracticeGridOptions.edit = function (e) {
        preventActionPrac = true;
        $(".k-grid-cancel").unbind('click');
        $(".k-grid-cancel").bind('click', function (event) {
            localStorageService.add("cDirty", 'false');
            if (localStorageService.get("cDirty") == 'true') {
                event.preventDefault();
                event.stopPropagation();
                bootbox.dialog({
                    message: "Are you sure you want to leave?",
                    title: "Legal Solutions Suite",
                    buttons: {
                        Yes: {
                            label: CommonLabels.Yes,
                            callback: function () {
                                localStorageService.add("cDirty", 'false');
                                $(".k-grid-cancel").click();
                            }
                        },
                        No: {
                            label: CommonLabels.No,
                            callback: function () {
                                localStorageService.add("cDirty", 'true');
                            }
                        }
                    }
                });
            }
        });
    }

    function lawyerPracticeGridOptionsremove(e) {
        if (e !== undefined)
            e.preventDefault();
        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        bootbox.dialog({
            message: $scope.Labels.PracticeDeleteMsgLFP,
            title: $scope.Labels.LegalSolutionsSuite,
            buttons: {
                Yes: {
                    label: "Yes",
                    callback: function () {
                        $.ajax({
                            url: deleteLawyerPracticeAreaAPI,
                            cache: false,
                            dataType: "json",
                            data: {
                                iEnvId: profileData.EnvId,
                                iEmpId: dataItem.EMPLOYEE_ID,
                                iPracticeId: dataItem.TYPE_OF_LAW_ID
                            },
                            success: function (result) {
                                $scope.LawyerPracticeSource.read();
                            }
                        });
                    }
                },
                NO: {
                    label: "No"
                }
            }
        });
        // $scope.LawyerPracticeSource.read();
    }


    $scope.lawyerPracticeGridOptions.editable = {
        mode: "inline",
        confirmation: false
    };
    $scope.lawyerPracticeGridOptions.toolbar = [{ name: "create", text: " " }];

    $scope.lawyerPracticeGridOptions.saveChanges = function () {
        preventActionPrac = false;
    };

    $scope.lawyerPracticeGridOptions.cancel = function () {
        preventActionPrac = false;
    };

    $scope.lawyerPracticeGridOptions.dataBound = function () {
        preventActionPrac = false;
        commonLssService.CheckGrid('LSS Lawyer Practice Grid Export', 'lawyerPracticeGrid');
    };

    function NoofYearsEditor(container, options) {
        $('<input type="number" name="' + options.field + '"/>')
            .appendTo(container)
    }


    function PracticeDropDownEditor(container, options) {
        $('<input name="TYPE_OF_LAW_DESC" id="TYPE_OF_LAW_ID" required data-required-msg="' + $scope.Labels.PracticeAreaReqLFP + '" data-text-field="Description" data-value-field="Id" data-bind="value:' + options.field + '"/>')
            .appendTo(container)
            .kendoComboBox({
                autoBind: true,
                dataTextField: "Description",
                dataValueField: "Id",
                dataSource: $scope.SearchLawPracticeTypeDataSource,
                placeholder: "Select an item..."
            });
        var tooltipElement = $('<span class="k-invalid-msg" data-for="' + options.field + '"></span>');
        tooltipElement.appendTo(container);
    }
    //end practice area grid

    //others tab
    $scope.btnOthersSave = function ($event) {
        if ($event !== undefined)
            $event.preventDefault();
        var empID = $scope.expandedEmployeeID;
        $.ajax({
            url: UpdateLawyersOthersInfoAPI,
            data: {
                iEnvId: localStorageService.get("userProfileData").EnvId,
                LawyerId: $scope.expandedEmployeeID,
                Honors: $("#txtHonors_" + empID).val(),
                Comments: $("#txtAttComments_" + empID).val(),
                EmpId: localStorageService.get("userProfileData").EmployeeId
            },
            dataType: "json",
            success: function (result) {
                showLssNotification($scope.Labels.LegalSolutionsSuite, $scope.Labels.OtherSaveMsg, 'success');
            },
            error: function (result) {
            }
        });
    }
    //end others tab

    //Start: Education tab

    $scope.btnEduSave = function ($event) {
        if ($event !== undefined)
            $event.preventDefault();
        $scope.FillLawyerEduInfo();

        lssAPIFactory.lssAPIConnect('POST', UpdateLawyerEducationInfoAPI,
        {
            iEnvId: profileData.EnvId,
            EmpId: profileData.EmployeeId,
            LawyerId: $scope.expandedEmployeeID,
            LawyerEducationInfo: JSON.stringify($scope.LawyerEduInfo)
        })
            .success(function (result) {
                showLssNotification($scope.Labels.LegalSolutionsSuite, $scope.Labels.OtherSaveMsg, 'success');
            })
            .error(function (result) {
                alert(result);
            });
    }

    $scope.FillLawyerEduInfo = function () {
        $scope.LawyerEduInfo.GRADUATE1_SCHOOL_ID = $scope.LawyerEduInfo.GRADUATE1_SCHOOL_ID === "" ? 0 : $scope.LawyerEduInfo.GRADUATE1_SCHOOL_ID;
        $scope.LawyerEduInfo.GRADUATE2_SCHOOL_ID = $scope.LawyerEduInfo.GRADUATE2_SCHOOL_ID === "" ? 0 : $scope.LawyerEduInfo.GRADUATE2_SCHOOL_ID;
        //$scope.LawyerEduInfo.UNDERGRADUATE_SCHOOL_ID = $scope.LawyerEduInfo.UNDERGRADUATE_SCHOOL_ID === "" ? 0 : $scope.LawyerEduInfo.UNDERGRADUATE_SCHOOL_ID;

        $scope.LawyerEduInfo.UNDERGRADUATE_SCHOOL_ID = $("#txtUGSchoolId_" + $scope.expandedEmployeeID).val() == "" ? 0 : $("#txtUGSchoolId_" + $scope.expandedEmployeeID).val();
        $scope.LawyerEduInfo.LAW_SCHOOL_ID = $("#txtLawSchoolId_" + $scope.expandedEmployeeID).val() == "" ? 0 : $("#txtLawSchoolId_" + $scope.expandedEmployeeID).val();
        $scope.LawyerEduInfo.GRADUATE1_SCHOOL_ID = $("#txtGrad1SchoolId_" + $scope.expandedEmployeeID).val() == "" ? 0 : $("#txtGrad2SchoolId_" + $scope.expandedEmployeeID).val();
        $scope.LawyerEduInfo.GRADUATE2_SCHOOL_ID = $("#txtGrad2SchoolId_" + $scope.expandedEmployeeID).val() == "" ? 0 : $("#txtGrad2SchoolId_" + $scope.expandedEmployeeID).val();

        $scope.LawyerEduInfo.UNDERGRADUATE_SCHOOL = $("#txtUGSchool_" + $scope.expandedEmployeeID).val(); //
        //if ($scope.LawyerEduInfo.UNDERGRADUATE_SCHOOL_ID != 0)
        //    $scope.LawyerEduInfo.UNDERGRADUATE_SCHOOL_ID = $scope.LawyerEduInfo.UNDERGRADUATE_SCHOOL === "" ? 0 : $scope.LawyerEduInfo.UNDERGRADUATE_SCHOOL_ID;
        $scope.LawyerEduInfo.UNDERGRADUATE_DEGREE = $("#txtUGDegree_" + $scope.expandedEmployeeID).val();
        $scope.LawyerEduInfo.UNDERGRADUATE_YEAR = $("#txtUGYear_" + $scope.expandedEmployeeID).val() === "" ? 0 : $("#txtUGYear_" + $scope.expandedEmployeeID).val();
        $scope.LawyerEduInfo.UNDERGRADUATE_ADDITIONAL_DESC = $("#txtUGDesc_" + $scope.expandedEmployeeID).val();
        $scope.LawyerEduInfo.GRADUATE1_SCHOOL = $("#txtGrad1School_" + $scope.expandedEmployeeID).val(); //
        //if ($scope.LawyerEduInfo.GRADUATE1_SCHOOL_ID != 0)
        //    $scope.LawyerEduInfo.GRADUATE1_SCHOOL_ID = $scope.LawyerEduInfo.GRADUATE1_SCHOOL === "" ? 0 : $scope.LawyerEduInfo.GRADUATE1_SCHOOL_ID;
        $scope.LawyerEduInfo.GRADUATE1_DEGREE = $("#txtGrad1Degree_" + $scope.expandedEmployeeID).val();
        $scope.LawyerEduInfo.GRADUATE1_YEAR = $("#txtGrad1Year_" + $scope.expandedEmployeeID).val() === "" ? 0 : $("#txtGrad1Year_" + $scope.expandedEmployeeID).val();
        $scope.LawyerEduInfo.GRADUATE1_ADDITIONAL_DESC = $("#txtGrad1Desc_" + $scope.expandedEmployeeID).val();
        $scope.LawyerEduInfo.GRADUATE2_SCHOOL = $("#txtGrad2School_" + $scope.expandedEmployeeID).val(); //
        //if ($scope.LawyerEduInfo.GRADUATE2_SCHOOL_ID != 0)
        //    $scope.LawyerEduInfo.GRADUATE2_SCHOOL_ID = $scope.LawyerEduInfo.GRADUATE2_SCHOOL === "" ? 0 : $scope.LawyerEduInfo.GRADUATE2_SCHOOL_ID;
        $scope.LawyerEduInfo.GRADUATE2_DEGREE = $("#txtGrad2Degree_" + $scope.expandedEmployeeID).val();
        $scope.LawyerEduInfo.GRADUATE2_YEAR = $("#txtGrad2Year_" + $scope.expandedEmployeeID).val() === "" ? 0 : $("#txtGrad2Year_" + $scope.expandedEmployeeID).val();
        $scope.LawyerEduInfo.GRADUATE2_ADDITIONAL_DESC = $("#txtGrad2Desc_" + $scope.expandedEmployeeID).val();
        $scope.LawyerEduInfo.LAW_SCHOOL = $("#txtLawSchool_" + $scope.expandedEmployeeID).val(); //
        //if ($scope.LawyerEduInfo.LAW_SCHOOL_ID != 0)
        //    $scope.LawyerEduInfo.LAW_SCHOOL_ID = $scope.LawyerEduInfo.LAW_SCHOOL === "" ? 0 : $scope.LawyerEduInfo.LAW_SCHOOL_ID;
        $scope.LawyerEduInfo.LAW_DEGREE = $("#txtLawDegree_" + $scope.expandedEmployeeID).val();
        $scope.LawyerEduInfo.LAW_YEAR = $("#txtLawYear_" + $scope.expandedEmployeeID).val() === "" ? 0 : $("#txtLawYear_" + $scope.expandedEmployeeID).val();
        $scope.LawyerEduInfo.LAW_ADDITIONAL_DESC = $("#txtLawDesc_" + $scope.expandedEmployeeID).val();
    }

    //End: Education tab

    $scope.onSelectCredentials = function (e) {
        $scope.theLawGrid.dataSource.read();
    }
    $scope.SearchCollege = function ($event, Type, Role) {
        $event.preventDefault();
        $scope.CollegeType = Type;
        $scope.CollegeRole = Role;

        var params = { 'Type': Type, 'Role': Role };
        commonLssService.setPopupParameters(params);

        //var _url = returnAppUrl(true) + "?popup=/Tools/LawFirmLookup/CollegeLookup/POPUP," + Type + "," + Role;
        var _url = returnAppUrl(true) + "/Views/Tools/LawFirmLookup/CollegeLookup.html?popup=true";
        //showInModalWindow($("#dlgCollege"), "School Details", _url, $(window).width() - 800 + "px", $(window).height() - 120 + "px", null, OnCollegeClose);
        commonLssService.showInModalWindow($("#dlgCollege"), $scope.dlgCollege, "School Details", _url, $(window).width() - 800 + "px", $(window).height() - 120 + "px", null, OnCollegeClose);
    }

    $scope.clrSearchCollege = function ($event, Type, empId) {
        $event.preventDefault();
        $("#" + Type + "_" + empId).val("");
        $("#" + Type + "Id_" + empId).val("");
    }

    function OnCollegeClose() {
        var CollegeData = localStorageService.get("AssignedCollege");
        if (CollegeData != null) {
            if ($scope.CollegeType == "LAW") {
                $("#txtLawSchool_" + $scope.expandedEmployeeID).val(CollegeData.CollegeName);
                //$scope.LawyerEduInfo.LAW_SCHOOL_ID = CollegeData.CollegeID;
                $("#txtLawSchoolId_" + $scope.expandedEmployeeID).val(CollegeData.CollegeID);
            }
            else if ($scope.CollegeRole == "UG") {
                $("#txtUGSchool_" + $scope.expandedEmployeeID).val(CollegeData.CollegeName);
                //$scope.LawyerEduInfo.UNDERGRADUATE_SCHOOL_ID = CollegeData.CollegeID;
                $("#txtUGSchoolId_" + $scope.expandedEmployeeID).val(CollegeData.CollegeID);
            }
            else if ($scope.CollegeRole == "GRAD1") {
                $("#txtGrad1School_" + $scope.expandedEmployeeID).val(CollegeData.CollegeName);
                //$scope.LawyerEduInfo.GRADUATE1_SCHOOL_ID = CollegeData.CollegeID;
                $("#txtGrad1SchoolId_" + $scope.expandedEmployeeID).val(CollegeData.CollegeID);
            }
            else if ($scope.CollegeRole == "GRAD2") {
                $("#txtGrad2School_" + $scope.expandedEmployeeID).val(CollegeData.CollegeName);
                //$scope.LawyerEduInfo.GRADUATE2_SCHOOL_ID = CollegeData.CollegeID;
                $("#txtGrad2SchoolId_" + $scope.expandedEmployeeID).val(CollegeData.CollegeID);
            }
        }
    }
}]);